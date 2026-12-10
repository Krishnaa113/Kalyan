import dotenv from 'dotenv';
import axios from 'axios';
import { ALL_ALLOWED_MARKETS, MARKET1_NAMES, MARKET2_NAMES } from '../src/constants/marketGroups.js';
import { getTrustopeMarketName } from '../src/utils/trustope.config.js';
import ResultService from '../src/services/result.service.js';

dotenv.config();

const apiKey = process.env.TRUSTOPE_API_KEY;
if (!apiKey) {
    console.error('TRUSTOPE_API_KEY missing');
    process.exit(1);
}

const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

const formatResult = (row) => {
    if (!row) return 'NO MATCH';
    const open = row.aankdo_open || row.figure_open || '-';
    const close = row.aankdo_close || row.figure_close || '-';
    const jodi = row.jodi || `${row.figure_open || ''}${row.figure_close || ''}` || '-';
    if (row.aankdo_open || row.aankdo_close) {
        return `${row.aankdo_date} | ${open}-${(row.figure_open ?? '')}${(row.figure_close ?? '')}-${close}`;
    }
    return `${row.aankdo_date} | jodi=${jodi}`;
};

const results = { ok: [], fail: [], noData: [] };

console.log(`\n=== Trustope audit for ${today} (IST) ===\n`);

for (const dbName of ALL_ALLOWED_MARKETS) {
    const group = MARKET2_NAMES.includes(dbName) ? 'disawar' : 'home';
    const trustopeName = getTrustopeMarketName(dbName);

    try {
        const response = await ResultService.fetchTrustopeMarketResult(trustopeName);

        if (!response || !Array.isArray(response.results) || response.results.length === 0) {
            results.noData.push({ dbName, trustopeName, group, reason: 'API empty/404' });
            console.log(`[${group.toUpperCase()}] ${dbName.padEnd(18)} | ${trustopeName.padEnd(20)} | NO DATA`);
            continue;
        }

        const latest = ResultService.pickLatestTrustopeResult(response.results, trustopeName, today);
        const todayRow = response.results.find(
            (r) => (r.market_name || '').toUpperCase() === trustopeName.toUpperCase() && r.aankdo_date === today
        );
        const picked = todayRow || latest;

        if (!picked) {
            const altNames = [...new Set(response.results.map((r) => r.market_name))].slice(0, 5);
            results.fail.push({
                dbName,
                trustopeName,
                group,
                reason: `No exact match; API returned: ${altNames.join(', ')}`,
            });
            console.log(`[${group.toUpperCase()}] ${dbName.padEnd(18)} | ${trustopeName.padEnd(20)} | FAIL — ${altNames.join(', ')}`);
            continue;
        }

        const isToday = picked.aankdo_date === today;
        const entry = { dbName, trustopeName, group, result: formatResult(picked), isToday };
        if (isToday) results.ok.push(entry);
        else results.fail.push({ ...entry, reason: `Latest is ${picked.aankdo_date}, not today` });

        const status = isToday ? 'OK' : 'STALE';
        console.log(`[${group.toUpperCase()}] ${dbName.padEnd(18)} | ${trustopeName.padEnd(20)} | ${status} | ${formatResult(picked)}`);
    } catch (err) {
        const msg = err?.response?.data?.message || err.message;
        results.fail.push({ dbName, trustopeName, group, reason: msg });
        console.log(`[${group.toUpperCase()}] ${dbName.padEnd(18)} | ${trustopeName.padEnd(20)} | ERROR | ${msg}`);
    }
}

console.log('\n=== Summary ===');
console.log(`Total markets: ${ALL_ALLOWED_MARKETS.length}`);
console.log(`OK (today's result): ${results.ok.length}`);
console.log(`Stale / name mismatch / error: ${results.fail.length}`);
console.log(`No API data: ${results.noData.length}`);

if (results.fail.length > 0) {
    console.log('\n--- Needs attention ---');
    for (const f of results.fail) {
        console.log(`  ${f.dbName} (${f.trustopeName}): ${f.reason || f.result}`);
    }
}

if (results.noData.length > 0) {
    console.log('\n--- No data from Trustope ---');
    for (const n of results.noData) {
        console.log(`  ${n.dbName} (${n.trustopeName})`);
    }
}
