import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import ResultService from './src/services/result.service.js';

await mongoose.connect(process.env.MONGO_URI);

const result = await ResultService.syncExternalResults();
console.log(result);

process.exit(0);
