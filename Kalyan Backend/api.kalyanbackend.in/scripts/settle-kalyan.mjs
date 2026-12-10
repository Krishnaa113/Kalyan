import dotenv from 'dotenv';
import mongoose from 'mongoose';
import ResultService from '../src/services/result.service.js';
import ResultController from '../src/controllers/result.controller.js';
import MarketModel from '../src/models/market.model.js';
import ResultModel from '../src/models/result.model.js';
import BetModel from '../src/models/bet.model.js';

dotenv.config();
await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.DATABASE });

console.log('Running Trustope sync...');
const sync = await ResultService.syncExternalResults();
console.log('Sync:', sync);

const market = await MarketModel.findOne({ name: { $regex: /^kalyan$/i } });
const date = '2026-09-02';
const result = await ResultModel.findOne({ marketId: market._id, date });
console.log('\nKalyan result after sync:', JSON.stringify({
    open: result?.openResult,
    close: result?.closeResult,
    jodi: result?.jodiDigit,
}, null, 2));

if (result?.closeResult?.digit || result?.closeResult?.single) {
    await ResultController.settleAllSessionsForResult(market._id, date, result, { forceRecalculate: true });
    console.log('Settlement triggered.');
}

const pending = await BetModel.countDocuments({ marketId: market._id, date, status: 'PENDING' });
console.log('Pending Kalyan bets:', pending);

await mongoose.disconnect();
