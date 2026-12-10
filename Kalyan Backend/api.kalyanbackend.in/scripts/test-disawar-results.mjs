import dotenv from 'dotenv';
import ResultService from '../src/services/result.service.js';

dotenv.config();

const names = ['DISAWER', 'FARIDABAD', 'GALI', 'GHAZIABAD', 'DELHI BAZAR', 'SHRI GANESH'];
const today = new Date(Date.now() + (5.5 * 60 * 60 * 1000)).toISOString().slice(0, 10);

for (const n of names) {
    const r = await ResultService.fetchTrustopeMarketResult(n);
    const latest = ResultService.pickLatestTrustopeResult(r?.results || [], n, today);
    if (latest) {
        console.log(n, '->', latest.aankdo_date, 'jodi=', latest.jodi, 'open=', latest.figure_open, 'close=', latest.figure_close);
    } else {
        console.log(n, '-> NO MATCH');
    }
}
