import dotenv from 'dotenv';
import mongoose from 'mongoose';
import MarketModel from '../src/models/market.model.js';
import { MARKET1_NAMES, MARKET2_NAMES, getMarketDefaults } from '../src/constants/marketGroups.js';
import { buildTimeString } from '../src/utils/marketTime.helper.js';

dotenv.config();

const toTitleCase = (name) => name.replace(/\b\w/g, (c) => c.toUpperCase());

const allNames = [
    ...MARKET1_NAMES.map((n) => ({ name: n, group: 'home' })),
    ...MARKET2_NAMES.map((n) => ({ name: n, group: 'disawar' })),
];

await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.DATABASE });

let updated = 0;
for (const { name, group } of allNames) {
    const defaults = getMarketDefaults(name);
    if (!defaults) continue;

    const result = await MarketModel.updateOne(
        { name: { $regex: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } },
        {
            $set: {
                displayGroup: group,
                openTime: buildTimeString(defaults.open),
                closeTime: buildTimeString(defaults.close),
                dayConfiguration: {
                    monday: 1,
                    tuesday: 1,
                    wednesday: 1,
                    thursday: 1,
                    friday: 1,
                    saturday: 1,
                    sunday: 1,
                },
            },
        }
    );
    if (result.modifiedCount > 0) updated += 1;
    console.log(`${toTitleCase(name)}: matched=${result.matchedCount} modified=${result.modifiedCount}`);
}

console.log(`Done. Updated ${updated} markets.`);
await mongoose.disconnect();
