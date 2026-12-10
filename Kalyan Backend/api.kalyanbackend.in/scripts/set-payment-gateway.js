/**
 * One-off: set company payment gateway in DB.
 * Usage: node scripts/set-payment-gateway.js pay0
 */
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Company from '../src/models/company.model.js';

dotenv.config();

const gateway = (process.argv[2] || 'pay0').toLowerCase();
if (gateway !== 'trustope' && gateway !== 'pay0') {
    console.error('Usage: node scripts/set-payment-gateway.js [trustope|pay0]');
    process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);
let company = await Company.findOne();
if (!company) {
    company = await Company.create({ paymentGateway: gateway });
} else {
    company.paymentGateway = gateway;
    await company.save();
}
console.log(`paymentGateway=${company.paymentGateway} updatedAt=${company.updatedAt}`);
await mongoose.disconnect();
