/**
 * One-time: refund PENDING Half Sangam bets placed with the old "digit sum 0–27" rule.
 * Those bets can't be settled under the new rule (Open Panna + Close Ank / Open Ank + Close Panna).
 *
 *   node scripts/refund-old-half-sangam-bets.mjs           → dry run, only lists the bets
 *   node scripts/refund-old-half-sangam-bets.mjs --apply   → refunds them to the deposit balance
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import BetModel from '../src/models/bet.model.js';
import WalletModel from '../src/models/wallet.model.js';
import WalletTransaction from '../src/models/walletTransaction.model.js';
import { parseHalfSangam } from '../src/utils/halfSangam.helper.js';

dotenv.config();
const apply = process.argv.includes('--apply');

await mongoose.connect(process.env.MONGO_URI);

const pending = await BetModel.find({ status: 'PENDING', gameName: { $regex: /half\s*sangam/i } });
const oldBets = pending.filter((bet) => !parseHalfSangam(bet.openHalfSangam, bet.closeHalfSangam).valid);

console.log(`${oldBets.length} old Half Sangam bet(s) to refund${apply ? '' : ' (dry run — add --apply to refund)'}`);

let total = 0;
for (const bet of oldBets) {
    console.log(`- ${bet._id}  user ${bet.userId}  ${bet.date}  number ${bet.openHalfSangam ?? bet.betNumber}  ₹${bet.amount}`);
    total += Number(bet.amount || 0);
    if (!apply) continue;

    const wallet = await WalletModel.findOne({ userId: bet.userId });
    if (!wallet) {
        console.log('  ! wallet not found, skipped');
        continue;
    }
    wallet.depositBalance += Number(bet.amount || 0);
    await wallet.save();
    await WalletTransaction.create({
        walletId: wallet._id,
        userId: bet.userId,
        amount: Number(bet.amount || 0),
        type: 'REFUND',
        title: 'Half Sangam bet refunded',
        status: 'SUCCESS',
        description: `Refund for old Half Sangam bet (Bet ID: ${bet._id}) — game rules updated`,
    });
    bet.status = 'REFUND';
    bet.winAmount = 0;
    await bet.save();
}

console.log(`Total: ₹${total}`);
await mongoose.disconnect();
