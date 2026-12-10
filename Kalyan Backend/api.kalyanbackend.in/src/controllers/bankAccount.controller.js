import BankAccount from '../models/bankAccount.model.js';
import User from '../models/users.model.js';

class BankAccountController {

    // Add Bank Account
    static async addBankAccount(req, res) {
        try {
            const { userId } = req.params;
            const { type, upiId, mobileNumber } = req.body;

            if (!['UPI', 'MOBILE'].includes(type)) {
                return res.status(400).json({ success: false, message: 'Invalid account type' });
            }

            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            const newAccount = { userId, type };
            if (type === 'UPI') {
                if (!upiId) {
                    return res.status(400).json({ success: false, message: 'UPI ID is required' });
                } else if (!upiId.includes('@')) {
                    return res.status(400).json({ success: false, message: 'Enter a valid UPI ID' });
                }
                Object.assign(newAccount, { upiId });
            } else {
                if (!mobileNumber) {
                    return res.status(400).json({ success: false, message: 'Mobile number is required' });
                } else if (mobileNumber.length !== 10 || !/^\d{10}$/.test(mobileNumber)) {
                    return res.status(400).json({ success: false, message: 'Enter a valid 10-digit mobile number' });
                }
                Object.assign(newAccount, { mobileNumber });
            }

            const account = await BankAccount.create(newAccount);

            return res.status(200).json({
                success: true,
                message: 'Bank account added successfully',
                data: account
            });

        } catch (error) {
            console.error('Error in addBankAccount:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Get Bank Accounts
    static async getBankAccounts(req, res) {
        try {
            const { userId } = req.params;
            const accounts = await BankAccount.find({ userId });
            
            return res.status(200).json({
                success: true,
                message: 'Bank accounts retrieved',
                data: accounts
            });

        } catch (error) {
             return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Delete Bank Account
    static async deleteBankAccount(req, res) {
        try {
            const {  accountId } = req.params;
            
            const filter = { _id: accountId };
            if (req.user?.role !== 'ADMIN') filter.userId = req.userId; // users delete only their own
            const account = await BankAccount.findOneAndDelete(filter);

            if (!account) {
                return res.status(404).json({ success: false, message: 'Account not found' });
            }

            return res.status(200).json({
                success: true,
                message: 'Bank account deleted successfully'
            });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default BankAccountController;
