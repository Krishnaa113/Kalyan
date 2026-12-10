import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();
await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.DATABASE });

const Bet = mongoose.connection.collection('bets');
const Result = mongoose.connection.collection('results');
const Market = mongoose.connection.collection('markets');

const m = await Market.findOne({ name: { $regex: /karnat.*night/i } });
if (!m) {
    console.log('Karnataka Night not found');
    process.exit(1);
}

console.log('MARKET:', m.name, m._id.toString());

const pending = await Bet.find({ marketId: m._id, status: 'PENDING' }).sort({ createdAt: -1 }).limit(10).toArray();
console.log('Pending:', pending.length);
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
        openSinglePanna: b.openSinglePanna,
    }));
}

const results = await Result.find({ marketId: m._id }).sort({ date: -1 }).limit(3).toArray();
console.log('\nResults:');
for (const r of results) {
    console.log(r.date, JSON.stringify({ open: r.openResult, close: r.closeResult, jodi: r.jodiDigit }));
}

await mongoose.disconnect();
