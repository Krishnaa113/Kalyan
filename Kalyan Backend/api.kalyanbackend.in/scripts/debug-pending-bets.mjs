import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);

const Bet = mongoose.connection.collection('bets');
const Result = mongoose.connection.collection('results');
const Market = mongoose.connection.collection('markets');

const markets = await Market.find({
    name: { $regex: /milan day|disawar/i },
}).toArray();

for (const m of markets) {
    console.log('\nMARKET:', m.name, m._id.toString());
    const bets = await Bet.find({ marketId: m._id, status: 'PENDING' })
        .sort({ createdAt: -1 })
        .limit(8)
        .toArray();
    for (const b of bets) {
        const fields = Object.fromEntries(
            Object.entries(b).filter(([k, v]) =>
                !['_id', 'userId', 'marketId', 'gameId', '__v'].includes(k) && v != null && v !== ''
            )
        );
        console.log('  BET', b._id.toString(), b.gameName, `date=${b.date}`, `time=${b.time}`, fields);
    }
    const results = await Result.find({ marketId: m._id }).sort({ date: -1 }).limit(3).toArray();
    for (const r of results) {
        console.log('  RESULT', r.date, {
            singleDigit: r.singleDigit,
            jodi: r.jodiDigit,
            open: r.openResult,
            close: r.closeResult,
        });
    }
}

await mongoose.disconnect();
