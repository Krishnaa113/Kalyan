
import mongoose from 'mongoose';
import Wallet from '../models/wallet.model.js';
import WalletTransaction from '../models/walletTransaction.model.js';
import WithdrawalRequest from '../models/withdrawalRequest.model.js';
import User from '../models/users.model.js';
import TrustopePaymentService from '../services/trustope.service.js';
import Pay0PaymentService from '../services/pay0.service.js';
import DepositRequest from '../models/depositRequest.model.js';
import Company from '../models/company.model.js';


class WalletController {

    static parseTimeToMinutes(timeStr) {
        if (!timeStr || typeof timeStr !== 'string') return null;
        const clean = timeStr.trim().toUpperCase();
        const match = clean.match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/);
        if (!match) return null;
        let hours = parseInt(match[1], 10);
        const mins = parseInt(match[2], 10);
        const period = match[3];
        if (period === 'PM' && hours < 12) hours += 12;
        if (period === 'AM' && hours === 12) hours = 0;
        if (hours < 0 || hours > 23 || mins < 0 || mins > 59) return null;
        return hours * 60 + mins;
    }

    static isWithinWithdrawWindow(openTime, closeTime) {
        const openMins = WalletController.parseTimeToMinutes(openTime);
        const closeMins = WalletController.parseTimeToMinutes(closeTime);
        if (openMins === null || closeMins === null) return true;
        const nowIST = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
        const currentMins = nowIST.getUTCHours() * 60 + nowIST.getUTCMinutes();
        if (openMins <= closeMins) {
            return currentMins >= openMins && currentMins <= closeMins;
        }
        return currentMins >= openMins || currentMins <= closeMins;
    }

    static async getActivePaymentGateway() {
        const company = await Company.findOne();
        const gateway = company?.paymentGateway || 'trustope';
        return gateway === 'pay0' ? 'pay0' : 'trustope';
    }

    static extractPaymentUrl(gatewayData) {
        if (!gatewayData) return null;
        return (
            gatewayData?.result?.payment_url
            || gatewayData?.payment_url
            || gatewayData?.data?.result?.payment_url
            || gatewayData?.data?.payment_url
            || null
        );
    }

    static isGatewayPaymentSuccessful(gateway, gatewayData) {
        const result = gatewayData?.result || gatewayData?.data?.result || gatewayData;
        if (!result) return false;
        const status = result.txnStatus || result.status;
        return status === 'SUCCESS' || status === 'COMPLETED';
    }

    static async createGatewayOrder(gateway, { user, amount, orderId }) {
        const customerMobile = user.mobile || '';
        const customerName = user.name || 'KalyanBoss User';

        if (gateway === 'pay0') {
            const pay0Response = await Pay0PaymentService.createOrder({
                customerMobile,
                customerName,
                amount,
                orderId,
            });
            return pay0Response;
        }

        return TrustopePaymentService.createOrder({
            customerMobile,
            amount,
            orderId,
        });
    }

    static async checkGatewayOrderStatus(gateway, orderId) {
        if (gateway === 'pay0') {
            return Pay0PaymentService.checkOrderStatus({ orderId });
        }
        return TrustopePaymentService.checkOrderStatus({ orderId });
    }

    static async creditWalletForDeposit({ userId, wallet, amount, gateway, depositRequestId }) {
        if (depositRequestId) {
            const depositRequest = await DepositRequest.findById(depositRequestId);
            if (depositRequest) {
                if (depositRequest.status === 'APPROVED') {
                    return { alreadyCredited: true };
                }
                if (depositRequest.status === 'PENDING') {
                    depositRequest.status = 'APPROVED';
                    depositRequest.adminRemark = `${gateway.toUpperCase()} payment verified`;
                    await depositRequest.save();
                }
            }
        }

        wallet.depositBalance += Number(amount);
        await wallet.save();

        await WalletTransaction.create({
            walletId: wallet._id,
            userId,
            amount: Number(amount),
            type: 'DEPOSIT',
            title: `Deposit via ${gateway === 'pay0' ? 'Pay0' : 'Trustope'}`,
            status: 'SUCCESS',
            description: `${gateway.toUpperCase()} payment verified`,
        });

        return { alreadyCredited: false };
    }

    // Get user wallet
    static async getWallet(req, res) {
        try {
            const userId = req.params.userId;
            let wallet = await Wallet.findOne({ userId });

            if (!wallet) {
                // Auto-create if not exists (fail-safe)
                wallet = await Wallet.create({ userId });
            }

            return res.status(200).json({
                success: true,
                message: 'Wallet retrieved successfully',
                data: wallet
            });
        } catch (error) {
            console.error('Error in getWallet:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Add Money (Deposit Request)
    static async addMoney(req, res) { 
        try {
            const userId = req.params.userId;
            const { amount, paymentProof, paymentMethod, utr, adminRemark, remark } = req.body;
            const requestedByAdmin = req.user?.role === 'ADMIN';

            if (!amount || amount <= 0) {
                return res.status(400).json({ success: false, message: 'Invalid amount' });
            }

            const wallet = await Wallet.findOne({ userId });
            if (!wallet) {
                return res.status(404).json({ success: false, message: 'Wallet not found' });
            }

            const note = adminRemark || remark || (requestedByAdmin ? 'Manual credit by admin' : 'User added money');
            const DepositRequest = await import('../models/depositRequest.model.js').then(m => m.default);

            // A user's UTR is only a claim: it stays PENDING until an admin approves it in Fund Requests.
            if (!requestedByAdmin) {
                const utrNumber = String(utr || '').trim();
                if (!utrNumber) {
                    return res.status(400).json({ success: false, message: 'UTR number is required' });
                }
                if (await DepositRequest.findOne({ utrNumber })) {
                    return res.status(400).json({ success: false, message: 'This UTR number has already been used' });
                }
                const transaction = await WalletTransaction.create({
                    walletId: wallet._id,
                    userId,
                    amount,
                    type: 'DEPOSIT',
                    title: 'Deposit',
                    status: 'PENDING',
                    description: note
                });
                await DepositRequest.create({
                    userId,
                    walletId: wallet._id,
                    transactionId: transaction._id,
                    amount,
                    status: 'PENDING',
                    paymentProof,
                    paymentMethod,
                    utrNumber
                });
                return res.status(200).json({
                    success: true,
                    pending: true,
                    message: 'Payment submitted. Money will be added after admin verifies your UTR.',
                    data: wallet,
                    transaction
                });
            }

            const transaction = await WalletTransaction.create({
                walletId: wallet._id,
                userId,
                amount,
                type: 'ADMIN_CREDIT',
                title: 'Money added by Admin',
                status: 'SUCCESS',
                description: note
            });

            wallet.depositBalance += Number(amount);
            await wallet.save();

            return res.status(200).json({
                success: true,
                message: 'Money added successfully by Admin',
                data: wallet,
                transaction
            });

        } catch (error) {
            console.error('Error in addMoney:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Deduct / Reduce Money (Admin)
    static async deductMoney(req, res) {
        try {
            const userId = req.params.userId;
            const { amount, adminRemark, remark, balanceType = 'ALL' } = req.body;

            if (!amount || Number(amount) <= 0) {
                return res.status(400).json({ success: false, message: 'Please enter a valid amount to deduct' });
            }

            const numAmount = Number(amount);
            const wallet = await Wallet.findOne({ userId });
            if (!wallet) {
                return res.status(404).json({ success: false, message: 'User wallet not found' });
            }

            const totalAvailable = (wallet.depositBalance || 0) + (wallet.winningBalance || 0) + (wallet.bonusBalance || 0) + (wallet.commissionBalance || 0);
            if (totalAvailable < numAmount) {
                return res.status(400).json({
                    success: false,
                    message: `Cannot deduct ₹${numAmount}. User only has ₹${totalAvailable} in total balance.`
                });
            }

            let remaining = numAmount;

            if (balanceType === 'WINNING') {
                if (wallet.winningBalance < numAmount) {
                    return res.status(400).json({ success: false, message: `Insufficient winning balance (₹${wallet.winningBalance})` });
                }
                wallet.winningBalance -= numAmount;
            } else if (balanceType === 'DEPOSIT') {
                if (wallet.depositBalance < numAmount) {
                    return res.status(400).json({ success: false, message: `Insufficient deposit balance (₹${wallet.depositBalance})` });
                }
                wallet.depositBalance -= numAmount;
            } else {
                // Priority: Winning -> Deposit -> Bonus -> Commission
                if (wallet.winningBalance > 0) {
                    const deductFromWin = Math.min(wallet.winningBalance, remaining);
                    wallet.winningBalance -= deductFromWin;
                    remaining -= deductFromWin;
                }
                if (remaining > 0 && wallet.depositBalance > 0) {
                    const deductFromDep = Math.min(wallet.depositBalance, remaining);
                    wallet.depositBalance -= deductFromDep;
                    remaining -= deductFromDep;
                }
                if (remaining > 0 && wallet.bonusBalance > 0) {
                    const deductFromBonus = Math.min(wallet.bonusBalance, remaining);
                    wallet.bonusBalance -= deductFromBonus;
                    remaining -= deductFromBonus;
                }
                if (remaining > 0 && wallet.commissionBalance > 0) {
                    const deductFromComm = Math.min(wallet.commissionBalance, remaining);
                    wallet.commissionBalance -= deductFromComm;
                    remaining -= deductFromComm;
                }
            }

            await wallet.save();

            const note = adminRemark || remark || 'Manual deduction by admin';
            const transaction = await WalletTransaction.create({
                walletId: wallet._id,
                userId,
                amount: numAmount,
                type: 'ADMIN_DEDUCT',
                title: 'Money deducted by Admin',
                status: 'SUCCESS',
                description: note
            });

            return res.status(200).json({
                success: true,
                message: `₹${numAmount} deducted successfully from user wallet`,
                data: wallet,
                transaction
            });

        } catch (error) {
            console.error('Error in deductMoney:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }


    // Get All Deposit Requests (Admin)
    static async getAllDepositRequests(req, res) {
        try {
            const { page = 1, limit = 10, status, mode, date } = req.query;
            const skip = (page - 1) * limit;
            const query = {};
            if (status) query.status = status;
            if (mode === 'auto') {
                query.paymentMethod = { $in: ['TRUSTOPE', 'PAY0'] };
            } else if (mode === 'manual') {
                query.paymentMethod = { $nin: ['TRUSTOPE', 'PAY0'] };
            }
            if (date) {
                const start = new Date(`${date}T00:00:00.000Z`);
                const end = new Date(`${date}T23:59:59.999Z`);
                query.createdAt = { $gte: start, $lte: end };
            }

            const DepositRequest = await import('../models/depositRequest.model.js').then(m => m.default);
            const [requests, total, totalAmountAgg] = await Promise.all([
                DepositRequest.find(query)
                    .populate('userId', 'name mobile email')
                    .populate('walletId')
                    .sort({ createdAt: -1 })
                    .skip(skip)
                    .limit(Number(limit)),
                DepositRequest.countDocuments(query),
                DepositRequest.aggregate([
                    { $match: { ...query, status: 'APPROVED' } },
                    { $group: { _id: null, total: { $sum: '$amount' } } },
                ]),
            ]);

            return res.status(200).json({
                success: true,
                message: 'Deposit requests retrieved',
                data: requests,
                totalApprovedAmount: totalAmountAgg[0]?.total || 0,
                pagination: {
                    total,
                    page: Number(page),
                    limit: Number(limit),
                    totalPages: Math.ceil(total / limit)
                }
            });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Approve Deposit (Admin)
    static async approveDeposit(req, res) {
        try {
            const { requestId } = req.params;
            const { adminRemark } = req.body;
            
            const DepositRequest = await import('../models/depositRequest.model.js').then(m => m.default);
            const request = await DepositRequest.findById(requestId);

            if (!request) {
                return res.status(404).json({ success: false, message: 'Request not found' });
            }

            if (request.status !== 'PENDING') {
                return res.status(400).json({ success: false, message: 'Request already processed' });
            }

            // Update Request Status
            request.status = 'APPROVED';
            request.adminRemark = adminRemark || 'Approved by Admin';
            await request.save();

            // Update Transaction Status
            await WalletTransaction.findByIdAndUpdate(request.transactionId, {
                status: 'SUCCESS',
                description: `Deposit Approved. ${adminRemark || ''}`
            });

            // Credit Wallet
            const wallet = await Wallet.findById(request.walletId);
            if(wallet){
                wallet.depositBalance += request.amount;
                await wallet.save();
            }

            return res.status(200).json({ success: true, message: 'Deposit Approved', data: request });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Reject Deposit (Admin)
    static async rejectDeposit(req, res) {
        try {
            const { requestId } = req.params;
            const { adminRemark } = req.body;

            const DepositRequest = await import('../models/depositRequest.model.js').then(m => m.default);
            const request = await DepositRequest.findById(requestId);

            if (!request) {
                return res.status(404).json({ success: false, message: 'Request not found' });
            }

            if (request.status !== 'PENDING') {
                return res.status(400).json({ success: false, message: 'Request already processed' });
            }

            request.status = 'REJECTED';
            request.adminRemark = adminRemark || 'Rejected by Admin';
            await request.save();

            await WalletTransaction.findByIdAndUpdate(request.transactionId, {
                status: 'FAILED',
                description: `Deposit Rejected. ${adminRemark || ''}`
            });

            return res.status(200).json({ success: true, message: 'Deposit Rejected', data: request });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Withdraw Money
    static async withdrawMoney(req, res) {
        try {
            const userId = req.params.userId;
            const { amount, accountId } = req.body;

            if (!amount || amount <= 0) {
                return res.status(400).json({ success: false, message: 'Invalid amount' });
            }

            if (!accountId) {
                return res.status(400).json({ success: false, message: 'Account ID is required' });
            }

            // Check if withdrawals are globally enabled
            const company = await Company.findOne();
            if (company?.maintenance?.enabled) {
                return res.status(503).json({
                    success: false,
                    message: company.maintenance.message || 'App is under maintenance. Withdrawals are paused.',
                });
            }
            if (company && company.withdrawalEnabled === false) {
                const notice = company.withdrawalNotice || 'Withdrawals are currently disabled by admin. Please try again later.';
                return res.status(400).json({ success: false, message: notice });
            }
            const limits = company?.limits || {};
            const minW = Number(limits.minWithdrawal || 0);
            const maxW = Number(limits.maxWithdrawal || 0);
            if (minW > 0 && Number(amount) < minW) {
                return res.status(400).json({ success: false, message: `Minimum withdrawal amount is ₹${minW}` });
            }
            if (maxW > 0 && Number(amount) > maxW) {
                return res.status(400).json({ success: false, message: `Maximum withdrawal amount is ₹${maxW}` });
            }
            if (!WalletController.isWithinWithdrawWindow(limits.withdrawOpenTime, limits.withdrawCloseTime)) {
                return res.status(400).json({
                    success: false,
                    message: `Withdrawals are allowed between ${limits.withdrawOpenTime} and ${limits.withdrawCloseTime} IST`,
                });
            }

            const getExistingRequest = await WithdrawalRequest.findOne({ userId, status: 'PENDING' });
            if (getExistingRequest) {
                return res.status(400).json({ success: false, message: 'You have already a withdrawal request' });
            }

            const BankAccount = await import('../models/bankAccount.model.js').then(m => m.default);
            const bankAccount = await BankAccount.findOne({ _id: accountId, userId });

            if (!bankAccount) {
                return res.status(400).json({ success: false, message: 'Invalid bank account selected' });
            }

            const wallet = await Wallet.findOne({ userId });
            if (!wallet) {
                return res.status(404).json({ success: false, message: 'Wallet not found' });
            }

            if (wallet.totalBalance < amount) {
                return res.status(400).json({ success: false, message: 'Insufficient balance' });
            }

            // Create Transaction
            const transaction = await WalletTransaction.create({
                walletId: wallet._id,
                userId,
                amount,
                type: 'WITHDRAWAL',
                title: 'Money Withdrawn from Wallet',
                status: 'PENDING', 
                description: 'User requested withdrawal'
            });

            // Create Withdrawal Request
            await WithdrawalRequest.create({
                userId,
                walletId: wallet._id,
                transactionId: transaction._id,
                amount,
                bankAccountId: bankAccount._id,
            });

            return res.status(200).json({
                success: true,
                message: 'Withdrawal request submitted',
                data: wallet
            });

        } catch (error) {
            console.error('Error in withdrawMoney:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Get all withdrawal requests (Admin)
    static async getAllWithdrawalRequests(req, res) {
        try {
            const { page = 1, limit = 10 } = req.query;
            const skip = (page - 1) * limit;

            const requests = await WithdrawalRequest.find()
                .populate('userId', 'name mobile email')
                .populate('walletId')
                .populate('bankAccountId')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit);

            const total = await WithdrawalRequest.countDocuments();

            return res.status(200).json({
                success: true,
                message: 'Withdrawal requests retrieved',
                data: requests,
                pagination: {
                    total,
                    page: Number(page),
                    limit: Number(limit),
                    totalPages: Math.ceil(total / limit)
                }
            });
        } catch (error) {
            console.error('Error in getAllWithdrawalRequests:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }



    // Approve withdrawal (Admin)
    static async approveWithdrawal(req, res) {
        try {
            const { requestId } = req.params;
            const { adminRemark } = req.body;

            const request = await WithdrawalRequest.findById(requestId);
            if (!request) {
                return res.status(404).json({ success: false, message: 'Request not found' });
            }

            if (request.status !== 'PENDING') {
                return res.status(400).json({ success: false, message: 'Request is already processed' });
            }

            // Deduct money from user wallet (prioritize winning, then deposit)
            const wallet = await Wallet.findById(request.walletId);
            if (!wallet) {
                return res.status(404).json({ success: false, message: 'Wallet not found' });
            }

            let remainingAmount = request.amount;
            const deductionBreakdown = {
                winning: 0,
                deposit: 0,
                bonus: 0,
                commission: 0
            };

            // First deduct from winning balance
            if (wallet.winningBalance > 0) {
                const deductFromWinning = Math.min(wallet.winningBalance, remainingAmount);
                wallet.winningBalance -= deductFromWinning;
                deductionBreakdown.winning = deductFromWinning;
                remainingAmount -= deductFromWinning;
            }

            // Then deduct from deposit balance
            if (remainingAmount > 0 && wallet.depositBalance > 0) {
                const deductFromDeposit = Math.min(wallet.depositBalance, remainingAmount);
                wallet.depositBalance -= deductFromDeposit;
                deductionBreakdown.deposit = deductFromDeposit;
                remainingAmount -= deductFromDeposit;
            }

            // Then deduct from bonus balance
            if (remainingAmount > 0 && wallet.bonusBalance > 0) {
                const deductFromBonus = Math.min(wallet.bonusBalance, remainingAmount);
                wallet.bonusBalance -= deductFromBonus;
                deductionBreakdown.bonus = deductFromBonus;
                remainingAmount -= deductFromBonus;
            }

            // Then deduct from commission balance
            if (remainingAmount > 0 && wallet.commissionBalance > 0) {
                const deductFromCommission = Math.min(wallet.commissionBalance, remainingAmount);
                wallet.commissionBalance -= deductFromCommission;
                deductionBreakdown.commission = deductFromCommission;
                remainingAmount -= deductFromCommission;
            }

            await wallet.save();

            // Save the breakdown to withdrawal request for future reference
            request.deductionBreakdown = deductionBreakdown;

            request.status = 'APPROVED';
            request.adminRemark = adminRemark || 'Approved by admin';
            await request.save();

            // Update Transaction Status
            await WalletTransaction.findByIdAndUpdate(request.transactionId, {
                status: 'SUCCESS',
                description: `Withdrawal approved. ${adminRemark || ''}`
            });

            return res.status(200).json({
                success: true,
                message: 'Withdrawal approved successfully',
                data: request
            });

        } catch (error) {
            console.error('Error in approveWithdrawal:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Reject withdrawal (Admin)
    static async rejectWithdrawal(req, res) {
        try {
            const { requestId } = req.params;
            const { adminRemark } = req.body;

            const request = await WithdrawalRequest.findById(requestId);
            if (!request) {
                return res.status(404).json({ success: false, message: 'Request not found' });
            }

            if (request.status !== 'PENDING') {
                return res.status(400).json({ success: false, message: 'Request is already processed' });
            }

            request.status = 'REJECTED';
            request.adminRemark = adminRemark || 'Rejected by admin';
            await request.save();

            // Update Transaction Status
            await WalletTransaction.findByIdAndUpdate(request.transactionId, {
                status: 'FAILED',
                description: `Withdrawal rejected. ${adminRemark || ''}`
            });

            // NOTE: We don't need to refund because money wasn't deducted yet when request was pending!

            return res.status(200).json({
                success: true,
                message: 'Withdrawal rejected successfully',
                data: request
            });

        } catch (error) {
            console.error('Error in rejectWithdrawal:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Get User Transactions (User)
    static async getUserTransactions(req, res) {
        try {
            const { userId } = req.params;
            const { page = 1, limit = 10, type } = req.query;
            const skip = (page - 1) * limit;

            const query = { userId };
            if (type) {
                query.type = type;
            }

            const transactions = await WalletTransaction.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit);

            const total = await WalletTransaction.countDocuments(query);

            return res.status(200).json({
                success: true,
                message: 'Transactions retrieved',
                data: transactions,
                pagination: {
                    total,
                    page: Number(page),
                    limit: Number(limit),
                    totalPages: Math.ceil(total / limit)
                }
            });

        } catch (error) {
            console.error('Error in getUserTransactions:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Get All Transactions (Admin)
    static async getAllTransactions(req, res) {
        try {
            const { page = 1, limit = 10, type, search } = req.query;
            const skip = (page - 1) * limit;

            let query = {};
            if (type) {
                query.type = type;
            }
            
            if (search) {
                 // Find users matching search
                 const users = await User.find({
                     $or: [
                         { name: { $regex: search, $options: 'i' } },
                         { mobile: { $regex: search, $options: 'i' } }
                     ]
                 }).select('_id');
                 
                 const userIds = users.map(u => u._id);
                 query.userId = { $in: userIds };
            }

            const transactions = await WalletTransaction.find(query)
                .populate('userId', 'name mobile email')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit);

            const total = await WalletTransaction.countDocuments(query);

            return res.status(200).json({
                success: true,
                message: 'All transactions retrieved',
                data: transactions,
                pagination: {
                    total,
                    page: Number(page),
                    limit: Number(limit),
                    totalPages: Math.ceil(total / limit)
                }
            });

        } catch (error) {
            console.error('Error in getAllTransactions:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Verify UTR Number
    static async verifyUTR(req, res) {
        try {
            const { userId, utrNumber, isPending } = req.body;

            if (!utrNumber) {
                return res.status(400).json({ success: false, message: 'UTR number is required' });
            }

            if (!userId) {
                return res.status(400).json({ success: false, message: 'User ID is required' });
            }

            const DepositRequest = await import('../models/depositRequest.model.js').then(m => m.default);

            // Check if UTR already exists
            const existingRequest = await DepositRequest.findOne({ utrNumber });

            if (existingRequest) {
                return res.status(200).json({
                    success: false,
                    message: 'UTR number already exists',
                    exists: true,
                    data: existingRequest
                });
            }

            return res.status(200).json({
                success: true,
                message: 'UTR number is available',
                exists: false
            });

        } catch (error) {
            console.error('Error in verifyUTR:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Submit Manual Deposit Request (QR / UPI + UTR / Screenshot)
    static async submitManualDeposit(req, res) {
        try {
            const userId = req.params.userId;
            const { amount, utrNumber, paymentMethod = 'UPI_QR' } = req.body;
            const numAmount = Number(amount);

            if (!numAmount || numAmount <= 0) {
                return res.status(400).json({ success: false, message: 'Valid deposit amount is required' });
            }
            if (!utrNumber || !String(utrNumber).trim()) {
                return res.status(400).json({ success: false, message: 'UTR number is required' });
            }

            const cleanUtr = String(utrNumber).trim();
            const company = await Company.findOne();
            if (company?.maintenance?.enabled) {
                return res.status(503).json({
                    success: false,
                    message: company.maintenance.message || 'App is under maintenance.',
                });
            }

            const limits = company?.limits || {};
            const minDep = Number(limits.minDeposit || 0);
            const maxDep = Number(limits.maxDeposit || 0);
            if (minDep > 0 && numAmount < minDep) {
                return res.status(400).json({ success: false, message: `Minimum deposit amount is ₹${minDep}` });
            }
            if (maxDep > 0 && numAmount > maxDep) {
                return res.status(400).json({ success: false, message: `Maximum deposit amount is ₹${maxDep}` });
            }

            const existingUtr = await DepositRequest.findOne({ utrNumber: cleanUtr });
            if (existingUtr) {
                return res.status(400).json({ success: false, message: 'UTR number already submitted' });
            }

            const wallet = await Wallet.findOne({ userId });
            if (!wallet) {
                return res.status(404).json({ success: false, message: 'Wallet not found' });
            }

            const paymentProof = req.file?.location || req.file?.key || req.body?.paymentProof || '';

            const transaction = await WalletTransaction.create({
                walletId: wallet._id,
                userId,
                amount: numAmount,
                type: 'DEPOSIT',
                title: 'Manual UPI / QR Deposit',
                status: 'PENDING',
                description: `UTR: ${cleanUtr}`,
            });

            const depositRequest = await DepositRequest.create({
                userId,
                walletId: wallet._id,
                transactionId: transaction._id,
                amount: numAmount,
                status: 'PENDING',
                paymentMethod: String(paymentMethod || 'UPI_QR'),
                utrNumber: cleanUtr,
                paymentProof,
                adminRemark: 'Manual deposit request submitted',
            });

            return res.status(201).json({
                success: true,
                message: 'Deposit request submitted successfully. Admin will verify shortly.',
                data: depositRequest,
            });
        } catch (error) {
            console.error('Error in submitManualDeposit:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Add Winning Amount to Wallet
    static async addWinning(req, res) {
        try {
            const userId = req.params.userId;
            const { amount } = req.body;

            if (!amount || amount <= 0) {
                return res.status(400).json({ success: false, message: 'Invalid amount' });
            }

            const wallet = await Wallet.findOne({ userId });
            if (!wallet) {
                return res.status(404).json({ success: false, message: 'Wallet not found' });
            }

            // Add winning amount
            wallet.winningBalance += Number(amount);
            await wallet.save();

            // Create transaction record
            await WalletTransaction.create({
                walletId: wallet._id,
                userId,
                amount,
                type: 'WINNING',
                title: 'Winning Amount',
                status: 'SUCCESS',
                description: 'Game winning amount credited'
            });

            return res.status(200).json({
                success: true,
                message: 'Winning amount added successfully',
                data: wallet
            });

        } catch (error) {
            console.error('Error in addWinning:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Admin manually create wallet (if needed, or for specific users)
    static async createWallet(req, res) {
        try {
            const { userId } = req.params;
            
            if (!userId) {
                return res.status(400).json({ success: false, message: 'User ID is required' });
            }

            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            let wallet = await Wallet.findOne({ userId });
            if (wallet) {
                return res.status(400).json({ success: false, message: 'Wallet already exists' });
            }

            wallet = await Wallet.create({ userId });

            return res.status(201).json({
                success: true,
                message: 'Wallet created successfully',
                data: wallet
            });

        } catch (error) {
            console.error('Error in createWallet:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Create payment order (gateway selected from admin company settings)
    static async createPaymentOrder(req, res) {
        try {
            const userId = req.params.userId;
            const { amount } = req.body;

            if (!amount || amount <= 0) {
                return res.status(400).json({ success: false, message: 'Invalid amount' });
            }

            const company = await Company.findOne();
            if (company?.maintenance?.enabled) {
                return res.status(503).json({
                    success: false,
                    message: company.maintenance.message || 'App is under maintenance.',
                });
            }
            const limits = company?.limits || {};
            const minDep = Number(limits.minDeposit || 0);
            const maxDep = Number(limits.maxDeposit || 0);
            if (minDep > 0 && Number(amount) < minDep) {
                return res.status(400).json({ success: false, message: `Minimum deposit amount is ₹${minDep}` });
            }
            if (maxDep > 0 && Number(amount) > maxDep) {
                return res.status(400).json({ success: false, message: `Maximum deposit amount is ₹${maxDep}` });
            }

            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            const gateway = await WalletController.getActivePaymentGateway();
            console.log('[Payment] create-order using gateway:', gateway);
            const orderId = `KB-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

            const gatewayResponse = await WalletController.createGatewayOrder(gateway, {
                user,
                amount,
                orderId,
            });

            if (!gatewayResponse.success) {
                const gatewayLabel = gateway === 'pay0' ? 'Pay0' : 'Trustope';
                return res.status(gatewayResponse.statusCode || 500).json({
                    success: false,
                    message: `${gatewayLabel}: ${gatewayResponse.message}`,
                    gateway,
                    data: gatewayResponse.data,
                });
            }

            const wallet = await Wallet.findOne({ userId });
            if (!wallet) {
                return res.status(404).json({ success: false, message: 'Wallet not found' });
            }

            const paymentMethod = gateway === 'pay0' ? 'PAY0' : 'TRUSTOPE';
            const depositRequest = await DepositRequest.create({
                userId,
                walletId: wallet._id,
                transactionId: new mongoose.Types.ObjectId(),
                amount,
                paymentMethod,
                utrNumber: orderId,
                status: 'PENDING',
                adminRemark: `${paymentMethod} payment initiated`,
            });

            const paymentUrl = WalletController.extractPaymentUrl(gatewayResponse.data);

            return res.status(200).json({
                success: true,
                message: `${paymentMethod} order created successfully`,
                data: {
                    gateway,
                    orderId,
                    paymentUrl,
                    depositRequestId: depositRequest._id,
                    gatewayData: gatewayResponse.data,
                    trustopeData: gatewayResponse.data, // backward compat for older app builds
                },
            });
        } catch (error) {
            console.error('Error in createPaymentOrder:', error);
            return res.status(error.statusCode || 500).json({
                success: false,
                message: error.message || 'Internal server error',
            });
        }
    }

    // Verify payment (uses deposit request payment method)
    static async verifyPayment(req, res) {
        try {
            const { orderId, depositRequestId } = req.body;
            const userId = req.params.userId;

            if (!orderId) {
                return res.status(400).json({ success: false, message: 'Order ID is required' });
            }

            let gateway = await WalletController.getActivePaymentGateway();
            if (depositRequestId) {
                const depositRequest = await DepositRequest.findById(depositRequestId);
                if (depositRequest?.paymentMethod === 'PAY0') gateway = 'pay0';
                if (depositRequest?.paymentMethod === 'TRUSTOPE') gateway = 'trustope';
            }

            const gatewayResponse = await WalletController.checkGatewayOrderStatus(gateway, orderId);

            if (!gatewayResponse.success) {
                return res.status(gatewayResponse.statusCode || 500).json({
                    success: false,
                    message: gatewayResponse.message,
                    data: gatewayResponse.data,
                });
            }

            const gatewayResult = gatewayResponse.data?.result;
            const isPaymentSuccessful = WalletController.isGatewayPaymentSuccessful(gateway, gatewayResponse.data);

            if (isPaymentSuccessful) {
                const wallet = await Wallet.findOne({ userId });
                if (!wallet) {
                    return res.status(404).json({ success: false, message: 'Wallet not found' });
                }

                let amount = Number(gatewayResult?.amount || 0);
                if (!amount && depositRequestId) {
                    const depositRequest = await DepositRequest.findById(depositRequestId);
                    amount = Number(depositRequest?.amount || 0);
                }
                const creditResult = await WalletController.creditWalletForDeposit({
                    userId,
                    wallet,
                    amount,
                    gateway,
                    depositRequestId,
                });

                return res.status(200).json({
                    success: true,
                    message: creditResult.alreadyCredited
                        ? 'Payment already verified'
                        : 'Payment verified and wallet credited',
                    data: gatewayResponse.data,
                });
            }

            if (depositRequestId) {
                const depositRequest = await DepositRequest.findById(depositRequestId);
                if (depositRequest && depositRequest.status === 'PENDING') {
                    depositRequest.status = 'REJECTED';
                    depositRequest.adminRemark = `${gateway.toUpperCase()} payment failed`;
                    await depositRequest.save();
                }
            }

            return res.status(400).json({
                success: false,
                message: 'Payment not successful',
                data: gatewayResponse.data,
            });
        } catch (error) {
            console.error('Error in verifyPayment:', error);
            return res.status(error.statusCode || 500).json({
                success: false,
                message: error.message || 'Internal server error',
            });
        }
    }

    // Amount Added By Admin Summary + Paginated List
    static async getAdminAddedFunds(req, res) {
        try {
            const { page = 1, limit = 10 } = req.query;
            const skip = (Number(page) - 1) * Number(limit);
            const now = new Date();
            const startOfToday = new Date(now);
            startOfToday.setHours(0, 0, 0, 0);
            const last7 = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            const last30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

            const baseMatch = { type: 'ADMIN_CREDIT', status: 'SUCCESS' };

            const [todayAgg, weekAgg, monthAgg, totalAgg, list, total] = await Promise.all([
                WalletTransaction.aggregate([{ $match: { ...baseMatch, createdAt: { $gte: startOfToday } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
                WalletTransaction.aggregate([{ $match: { ...baseMatch, createdAt: { $gte: last7 } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
                WalletTransaction.aggregate([{ $match: { ...baseMatch, createdAt: { $gte: last30 } } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
                WalletTransaction.aggregate([{ $match: baseMatch }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
                WalletTransaction.find(baseMatch).populate('userId', 'name mobile email').sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
                WalletTransaction.countDocuments(baseMatch),
            ]);

            return res.status(200).json({
                success: true,
                data: {
                    summary: {
                        today: todayAgg[0]?.total || 0,
                        last7Days: weekAgg[0]?.total || 0,
                        last30Days: monthAgg[0]?.total || 0,
                        total: totalAgg[0]?.total || 0,
                    },
                    transactions: list,
                    pagination: {
                        total,
                        page: Number(page),
                        limit: Number(limit),
                        totalPages: Math.ceil(total / Number(limit)),
                    },
                },
            });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Create Trustope payment order (legacy — delegates to active gateway)
    static async createTrustopeOrder(req, res) {
        return WalletController.createPaymentOrder(req, res);
    }

    // Verify Trustope payment (legacy — delegates to verifyPayment)
    static async verifyTrustopePayment(req, res) {
        return WalletController.verifyPayment(req, res);
    }
}

export default WalletController;