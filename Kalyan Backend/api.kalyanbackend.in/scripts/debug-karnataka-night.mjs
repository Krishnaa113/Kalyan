import dotenv from 'dotenv';
import mongoose from 'mongoose';
import ResultController from '../src/controllers/result.controller.js';
import ResultModel from '../src/models/result.model.js';

dotenv.config();
await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.DATABASE });

const Bet = mongoose.connection.collection('bets');
const Result = mongoose.connection.collection('results');
const Market = mongoose.connection.collection('markets');

const m = await Market.findOne({ name: { $regex: /^karnat/i } });
if (!m) {
    console.log('Karnataka market not found');
    process.exit(1);
}

console.log('MARKET:', m.name, m._id.toString(), 'group:', m.displayGroup);

const pending = await Bet.find({ marketId: m._id, status: 'PENDING' })
    .sort({ createdAt: -1 })
    .limit(15)
    .toArray();

console.log('\nPending bets:', pending.length);
for (const b of pending) {
    console.log({
        id: b._id.toString(),
        game: b.gameName,
        session: b.session,
        date: b.date,
        time: b.time,
        amount: b.amount,
        openDigit: b.openDigit,
        closeDigit: b.closeDigit,
        openSinglePanna: b.openSinglePanna,
        closeSinglePanna: b.closeSinglePanna,
        openjodiDigit: b.openjodiDigit,
        closejodiDigit: b.closejodiDigit,
        betNumber: b.betNumber,
        createdAt: b.createdAt,
    });
}

const results = await Result.find({ marketId: m._id }).sort({ date: -1 }).limit(5).toArray();
console.log('\nRecent results:');
for (const r of results) {
    console.log(r.date, {
        open: r.openResult,
        close: r.closeResult,
        jodi: r.jodiDigit,
        singleDigit: r.singleDigit,
    });
}

// Try settle today's / latest result dates for pending bets
const dates = [...new Set(pending.map((b) => b.date))];
for (const date of dates) {
    const resultDoc = await ResultModel.findOne({ marketId: m._id, date });
    if (!resultDoc) {
        console.log('\nNo result doc for bet date', date);
        continue;
    }
    console.log('\nSettling', m.name, date, '...');
    await ResultController.settleAllSessionsForResult(m._id, date, resultDoc, { forceRecalculate: true });
}

const stillPending = await Bet.countDocuments({ marketId: m._id, status: 'PENDING' });
console.log('\nPending after settle:', stillPending);

const after = await Bet.find({ marketId: m._id, status: { $in: ['WIN', 'LOSS'] } })
    .sort({ updatedAt: -1 })
    .limit(5)
    .toArray();
console.log('\nRecent settled:');
for (const b of after) {
    console.log(b.status, b.gameName, b.date, 'win:', b.winAmount, 'result:', b.resultNumber);
}

await mongoose.disconnect();
