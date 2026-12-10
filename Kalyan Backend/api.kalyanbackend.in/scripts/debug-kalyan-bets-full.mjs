import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();
await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.DATABASE });

const Bet = mongoose.connection.collection('bets');
const Market = mongoose.connection.collection('markets');

const m = await Market.findOne({ name: { $regex: /^kalyan$/i } });
const pending = await Bet.find({ marketId: m._id, status: 'PENDING', date: '2026-09-02' }).toArray();

console.log('Full pending bet fields:');
for (const b of pending) {
    const { _id, userId, marketId, gameId, __v, ...rest } = b;
    console.log('\n', b._id.toString(), b.gameName, b.session);
    console.log(JSON.stringify(rest, null, 2));
}

await mongoose.disconnect();
