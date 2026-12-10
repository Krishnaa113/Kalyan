import dotenv from 'dotenv';
import mongoose from 'mongoose';
import axios from 'axios';
import { getTrustopeConfig, getTrustopeMarketName } from '../src/utils/trustope.config.js';

dotenv.config();
await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.DATABASE });

const Market = mongoose.connection.collection('markets');
const m = await Market.findOne({ name: { $regex: /karnat.*night/i } });

console.log('Market DB fields:', {
    name: m.name,
    openResult: m.openResult,
    closeResult: m.closeResult,
    jodiResult: m.jodiResult,
    result: m.result?.toString(),
});

const { apiKey, resultsUrl } = getTrustopeConfig();
const trustopeName = getTrustopeMarketName(m.name);
const res = await axios.get(resultsUrl, {
    params: { market_name: trustopeName, api_key: apiKey },
    headers: { 'X-API-Key': apiKey },
    validateStatus: () => true,
});
const rows = (res.data?.results || []).filter((r) => r.aankdo_date >= '2026-09-01');
console.log('\nTrustope API (recent):', rows.slice(0, 3));

await mongoose.disconnect();
