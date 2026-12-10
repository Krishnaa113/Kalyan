import mongoose from 'mongoose';
import dotenv from 'dotenv';
import ResultController from '../src/controllers/result.controller.js';
import ResultModel from '../src/models/result.model.js';
import BetModel from '../src/models/bet.model.js';
import MarketModel from '../src/models/market.model.js';

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const pending = await BetModel.find({ status: 'PENDING' })
    .populate('marketId', 'name')
    .sort({ createdAt: -1 })
    .limit(20);

console.log(`Found ${pending.length} pending bets to settle`);

const settled = new Set();

for (const bet of pending) {
    const marketId = bet.marketId?._id || bet.marketId;
    const key = `${marketId}:${bet.date}`;
    if (settled.has(key)) continue;

    const result = await ResultModel.findOne({ marketId, date: bet.date });
    if (!result) {
        console.log('No result for', bet.marketId?.name || marketId, bet.date);
        continue;
    }

    console.log('Settling', bet.marketId?.name, bet.date);
    await ResultController.settleAllSessionsForResult(
        marketId,
        bet.date,
        result,
        { forceRecalculate: true }
    );
    settled.add(key);
}

const stillPending = await BetModel.countDocuments({ status: 'PENDING' });
console.log('Pending after settle:', stillPending);

await mongoose.disconnect();
