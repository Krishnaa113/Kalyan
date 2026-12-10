/**
 * READ-ONLY: lists every market's group and flags ones that look saved in the wrong group.
 *   node scripts/check-market-groups.mjs
 * The group decides the app tab, the allowed games and which Game Rates page pays winners.
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import MarketModel from '../src/models/market.model.js';
import {
    MARKET1_NAMES,
    MARKET2_NAMES,
    HIDDEN_APP_MARKETS,
    resolveMarketDisplayGroup,
} from '../src/constants/marketGroups.js';

dotenv.config();
await mongoose.connect(process.env.MONGO_URI);

const expectedFor = (name) => {
    const key = (name || '').trim().toLowerCase();
    if (MARKET1_NAMES.includes(key)) return 'home';
    if (MARKET2_NAMES.includes(key)) return 'disawar';
    if (HIDDEN_APP_MARKETS.includes(key)) return 'hidden';
    if (key.includes('starline')) return 'starline';
    return null; // not in the built-in lists
};

const markets = await MarketModel.find({}, 'name displayGroup isStarline status isClosed').lean();
const rows = markets
    .map((m) => {
        const group = resolveMarketDisplayGroup(m);
        const expected = expectedFor(m.name);
        let check = 'OK';
        if (expected === null) check = 'not in built-in lists — confirm by eye';
        else if (expected === 'hidden') check = 'hidden from app';
        else if (expected !== group) check = `⚠ looks wrong (expected ${expected})`;
        if (m.isStarline && m.displayGroup && m.displayGroup !== 'starline') check += ' · Starline flag but saved group is ' + m.displayGroup;
        return {
            market: m.name,
            savedGroup: m.displayGroup ?? '(none)',
            starlineFlag: m.isStarline ? 'yes' : 'no',
            groupUsed: group,
            active: m.status && !m.isClosed ? 'yes' : 'no',
            check,
        };
    })
    .sort((a, b) => a.groupUsed.localeCompare(b.groupUsed) || a.market.localeCompare(b.market));

console.table(rows);
const flagged = rows.filter((r) => r.check.startsWith('⚠') || r.check.includes('Starline flag'));
console.log(`${rows.length} markets · ${flagged.length} flagged`);
await mongoose.disconnect();
