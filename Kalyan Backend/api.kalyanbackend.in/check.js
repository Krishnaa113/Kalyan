import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import ResultController from './src/controllers/result.controller.js';
import ResultModel from './src/models/result.model.js';
import MarketModel from './src/models/market.model.js';
import BetModel from './src/models/bet.model.js';

await mongoose.connect(process.env.MONGO_URI);

const targets = [
  { marketId: '69a57ca935f86c661559d00e', date: '2026-07-08', betId: '6a4e393569819f09108a1aa0' },
  { marketId: '69a57b2a35f86c661559cff4', date: '2026-07-05', betId: '6a4a91a57d0c1d65e1ba4f1d' },
];

for (const t of targets) {
  const result = await ResultModel.findOne({ marketId: t.marketId, date: t.date });
  const market = await MarketModel.findById(t.marketId);
  console.log(`\n--- Recalculating ${market.name} / ${t.date} ---`);
  await ResultController.settleAllSessionsForResult(t.marketId, t.date, result, { forceRecalculate: true });

  const bet = await BetModel.findById(t.betId);
  console.log(`Bet ${t.betId} status after recalc: ${bet.status}, winAmount: ${bet.winAmount}`);
}

process.exit(0);
EOF
Output

import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

import ResultController from './src/controllers/result.controller.js';
import ResultModel from './src/models/result.model.js';
import MarketModel from './src/models/market.model.js';
import BetModel from './src/models/bet.model.js';

await mongoose.connect(process.env.MONGO_URI);

const targets = [
  { marketId: '69a57ca935f86c661559d00e', date: '2026-07-08', betId: '6a4e393569819f09108a1aa0' },
  { marketId: '69a57b2a35f86c661559cff4', date: '2026-07-05', betId: '6a4a91a57d0c1d65e1ba4f1d' },
];

for (const t of targets) {
  const result = await ResultModel.findOne({ marketId: t.marketId, date: t.date });
  const market = await MarketModel.findById(t.marketId);
  console.log(`\n--- Recalculating ${market.name} / ${t.date} ---`);
  await ResultController.settleAllSessionsForResult(t.marketId, t.date, result, { forceRecalculate: true });

  const bet = await BetModel.findById(t.betId);
  console.log(`Bet ${t.betId} status after recalc: ${bet.status}, winAmount: ${bet.winAmount}`);
}

process.exit(0);