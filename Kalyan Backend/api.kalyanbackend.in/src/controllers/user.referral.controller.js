
import User from '../models/users.model.js';
import Wallet from '../models/wallet.model.js';
import WalletTransaction from '../models/walletTransaction.model.js';

class ReferralController {

    // Get Referral Stats
    static async getReferralStats(req, res) {
        try {
            const userId = req.userId;
            const user = await User.findById(userId);

            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            // Count users referred by this user
            const referredCount = await User.countDocuments({ referredBy: user.referralCode });

            return res.status(200).json({
                success: true,
                message: 'Referral stats retrieved',
                data: {
                    referralCode: user.referralCode,
                    commission: user.referralWallet || 0,
                    totalPeopleAdded: referredCount
                }
            });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Exchange Commission to Main Wallet
    static async exchangeCommission(req, res) {
        try {
            const userId = req.userId;
            const user = await User.findById(userId);
            const wallet = await Wallet.findOne({ userId });

            if (!user || !wallet) {
                return res.status(404).json({ success: false, message: 'User or Wallet not found' });
            }

            const commission = user.referralWallet || 0;

            if (commission <= 0) {
                return res.status(400).json({ success: false, message: 'No commission to exchange' });
            }

            // Simple Transaction: Debit Referral Wallet, Credit Main Wallet
            user.referralWallet = 0;
            await user.save();

            wallet.depositBalance += commission; // Or winningBalance, usually deposit or separate bonus
            await wallet.save();

            // Create Transaction Record
            await WalletTransaction.create({
                walletId: wallet._id,
                userId: userId,
                amount: commission,
                type: 'BONUS', // or REFERRAL_EXCHANGE
                title: 'Referral Commission Exchange',
                status: 'SUCCESS',
                description: 'Exchanged referral commission to wallet'
            });

            return res.status(200).json({
                success: true,
                message: 'Commission exchanged successfully',
                data: {
                    updatedWalletBalance: wallet.depositBalance,
                    updatedCommission: user.referralWallet
                }
            });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default ReferralController;
