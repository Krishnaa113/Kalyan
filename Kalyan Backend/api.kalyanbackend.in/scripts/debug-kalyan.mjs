import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();
await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.DATABASE });

const Bet = mongoose.connection.collection('bets');
const Result = mongoose.connection.collection('results');
const Market = mongoose.connection.collection('markets');

const m = await Market.findOne({ name: { $regex: /^kalyan$/i } });
if (!m) {
    console.log('Kalyan not found');
    process.exit(1);
}

console.log('MARKET:', m.name, m._id.toString(), 'displayGroup:', m.displayGroup);
console.log('Market snapshot:', {
    openResult: m.openResult,
    closeResult: m.closeResult,
    jodiResult: m.jodiResult,
});

const pending = await Bet.find({ marketId: m._id, status: 'PENDING' })
    .sort({ createdAt: -1 })
    .toArray();
console.log('\nPending bets:', pending.length);
for (const b of pending) {
    console.log(JSON.stringify({
        id: b._id.toString().slice(-8),
        game: b.gameName,
        session: b.session,
        date: b.date,
        time: b.time,
        openDigit: b.openDigit,
        closeDigit: b.closeDigit,
        openjodiDigit: b.openjodiDigit,
        amount: b.amount,
    }));
}

const results = await Result.find({ marketId: m._id }).sort({ date: -1 }).limit(5).toArray();
console.log('\nResults:');
for (const r of results) {
    console.log(r.date, JSON.stringify({
        open: r.openResult,
        close: r.closeResult,
        jodi: r.jodiDigit,
        singleDigit: r.singleDigit,
    }));
}

await mongoose.disconnect();
