
import Joi from 'joi';
import BetModel from '../models/bet.model.js';
import MarketModel from '../models/market.model.js';
import WalletModel from '../models/wallet.model.js';
import UserModel from '../models/users.model.js';
import GameModel from '../models/game.model.js';
import WalletTransaction from '../models/walletTransaction.model.js';
import CompanyModel from '../models/company.model.js';
import moment from 'moment';
import ResultModel from '../models/result.model.js';
import {
    validateBetAllowed,
    getTodayDateIST,
} from '../utils/marketBetting.helper.js';
import {
    extractBetFields,
    betFieldsMatchSession,
    pickBetFieldsFromBody,
    validateBetNumberForGame,
    isHalfSangamGame,
    isFullSangamGame,
    parseSangamNumber,
    validateSangamBet,
    isGameAllowedForMarket,
    getAllowedGamesLabel,
} from '../utils/betGame.helper.js';
import { getMarketRateGroup } from '../utils/payout.helper.js';

const enrichBetForClient = (bet) => {
    const obj = bet?.toObject ? bet.toObject() : { ...bet };
    const session = obj.session
        || (obj.openDigit || obj.openSinglePanna || obj.openDoublePanna || obj.openTriplePanna || obj.openjodiDigit ? 'open' : 'close');

    const betNumber = obj.betNumber
        || obj.openjodiDigit || obj.closejodiDigit
        || obj.openDigit || obj.closeDigit
        || obj.openSinglePanna || obj.closeSinglePanna
        || obj.openDoublePanna || obj.closeDoublePanna
        || obj.openTriplePanna || obj.closeTriplePanna
        || (obj.openFullSangam && obj.closeFullSangam ? `${obj.openFullSangam}-${obj.closeFullSangam}` : null)
        || obj.openHalfSangam
        || null;

    return {
        ...obj,
        session,
        betNumber,
        isOpen: session === 'open',
        resultNumber: obj.resultNumber || null,
    };
};

class BetController {

    // Helper to check if market is open
    static isMarketOpen(market, isOpenBet) {
        // Current time in "HH:mm" format (24 hour)
        // Note: Server time might be UTC, need to handle timezone. Assuming IST for now as per user context (India).
        // Let's get current time in IST
        const now = new Date();
        const istOffset = 330 * 60000; // +5:30
        const istDate = new Date(now.getTime() + istOffset);
        
        const currentHours = istDate.getUTCHours();
        const currentMinutes = istDate.getUTCMinutes();
        const currentTime = (currentHours < 10 ? '0' : '') + currentHours + ':' + (currentMinutes < 10 ? '0' : '') + currentMinutes;

        const openTime = market.openTime;
        const closeTime = market.closeTime;

        if (isOpenBet) {
             // For "Open" bet, just need to be before Open Time
             return currentTime < openTime;
        } else {
             // For "Close" bet, need to be before Close Time
             return currentTime < closeTime;
        }
    }

    // Place Bet
    static async placeBet(req, res) {
        try {
            // Joi Validation Schema
            const betSchema = Joi.object({
                userId: Joi.string().required(),
                marketId: Joi.string().required(),
                gameId: Joi.string().required(),
                amount: Joi.number().min(1).required(),
                time: Joi.string().required(),
                session: Joi.string().valid('open', 'close').optional(),
                number: Joi.string().optional(),

                openDigit: Joi.string().optional(),
                closeDigit: Joi.string().optional(),

                openjodiDigit: Joi.string().optional(),
                closejodiDigit: Joi.string().optional(),

                openSinglePanna: Joi.string().optional(),
                closeSinglePanna: Joi.string().optional(),

                openDoublePanna: Joi.string().optional(),
                closeDoublePanna: Joi.string().optional(),

                openTriplePanna: Joi.string().optional(),
                closeTriplePanna: Joi.string().optional(),

                openHalfSangam: Joi.string().optional(),
                closeHalfSangam: Joi.string().optional(),

                openFullSangam: Joi.string().optional(),
                closeFullSangam: Joi.string().optional(),
                betNumber: Joi.string().optional(),
            });

            const { error, value } = betSchema.validate(req.body, {
                abortEarly: true,
                stripUnknown: true,
                allowUnknown: true,
            });
            if (error) {
                return res.status(400).json({ success: false, message: error.details[0].message });
            }

            const { marketId, gameId, amount, time } = value;
            // Users can only bet from their own wallet; only an admin may place a bet for someone else.
            const userId = req.user?.role === 'ADMIN' ? value.userId : String(req.userId);
            const betSession = value.session || req.body.session;
            const mergedBetBody = { ...value, ...pickBetFieldsFromBody(req.body) };

            const user = await UserModel.findById(userId);
            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }
            if (user.disable) {
                return res.status(403).json({ success: false, message: 'Your account is currently disabled. Please contact support.' });
            }
            if (user.bettingEnabled === false) {
                return res.status(403).json({ success: false, message: 'Betting is disabled for your account. Please contact support.' });
            }

            const companySettings = await CompanyModel.findOne();
            if (companySettings?.maintenance?.enabled) {
                return res.status(503).json({
                    success: false,
                    message: companySettings.maintenance.message || 'App is currently under maintenance. Please try again later.',
                });
            }
            const limits = companySettings?.limits || {};
            if (limits.globalBetting === false) {
                return res.status(403).json({ success: false, message: 'Betting is currently disabled by admin.' });
            }
            const minBid = Number(limits.minBid || 10);
            const maxBid = Number(limits.maxBid || 0);
            if (Number(amount) < minBid) {
                return res.status(400).json({ success: false, message: `Minimum bid amount is ₹${minBid}` });
            }
            if (maxBid > 0 && Number(amount) > maxBid) {
                return res.status(400).json({ success: false, message: `Maximum bid amount is ₹${maxBid}` });
            }

            // 2. Market Validation
            const market = await MarketModel.findById(marketId);
            if (!market) {
                return res.status(404).json({ success: false, message: 'Market not found' });
            }

            if (!market.status || market.isClosed) {
                return res.status(400).json({ success: false, message: 'Market is closed' });
            }

            const now = moment().utcOffset('+05:30');
            const todayDate = getTodayDateIST();
            const todayResult = await ResultModel.findOne({ marketId: market._id, date: todayDate });

            // 3. User Wallet Validation
            const wallet = await WalletModel.findOne({ userId });
            if (!wallet) {
                return res.status(404).json({ success: false, message: 'Wallet not found' });
            }

            const totalBalance = wallet.depositBalance + wallet.winningBalance + (wallet.bonus || 0);
            if (totalBalance < amount) {
                return res.status(400).json({ success: false, message: 'Insufficient balance' });
            }

            // 4. Game Validation
            const game = await GameModel.findById(gameId);
            if (!game) {
                 return res.status(404).json({ success: false, message: 'Game not found' });
            }
            if (!isGameAllowedForMarket(market, game.name)) {
                return res.status(400).json({ success: false, message: `Only ${getAllowedGamesLabel(market)} can be played on this market.` });
            }

            const { fields: betFields, found: hasBetNumber } = extractBetFields(mergedBetBody, game);
            if (!hasBetNumber) {
                return res.status(400).json({
                    success: false,
                    message: `Invalid bet number for game "${game.name}". Please select a number and try again.`,
                });
            }

            const {
                openDigit, closeDigit,
                openjodiDigit, closejodiDigit,
                openSinglePanna, closeSinglePanna,
                openDoublePanna, closeDoublePanna,
                openTriplePanna, closeTriplePanna,
                openHalfSangam, closeHalfSangam,
                openFullSangam, closeFullSangam,
            } = betFields;

            const inferredSession = (
                closeDigit || closeSinglePanna || closeDoublePanna || closeTriplePanna || closejodiDigit
            ) ? 'close' : 'open';
            const isSangam = isHalfSangamGame(game.name) || isFullSangamGame(game.name);
            // Sangam bets need the open result, so they always close at the open time.
            const resolvedSession = isSangam
                ? 'open'
                : (betSession === 'close' || betSession === 'open' ? betSession : inferredSession);

            if (!betFieldsMatchSession(game.name, resolvedSession, betFields)) {
                return res.status(400).json({ success: false, message: 'Bet number does not match the selected game and session.' });
            }

            // Starline declares one result per draw, so close bets could never be settled.
            if (getMarketRateGroup(market) === 'starline' && resolvedSession === 'close') {
                return res.status(400).json({ success: false, message: 'Starline has only one result per draw — please bet on Open.' });
            }

            const betCheck = validateBetAllowed({
                market,
                resultDoc: todayResult,
                session: resolvedSession,
                gameName: game.name,
                currentTimeStr: now.format('HH:mm:ss'),
                currentDay: now.format('dddd').toLowerCase(),
            });
            if (!betCheck.allowed) {
                return res.status(400).json({ success: false, message: betCheck.message });
            }

            if (isHalfSangamGame(game.name) && (!openHalfSangam || !closeHalfSangam)) {
                return res.status(400).json({
                    success: false,
                    message: 'Half Sangam needs Open Panna + Close Ank (e.g. 128-5) or Open Ank + Close Panna (e.g. 1-357).',
                });
            }

            if (isFullSangamGame(game.name) && (!openFullSangam || !closeFullSangam)) {
                return res.status(400).json({
                    success: false,
                    message: 'Full Sangam requires both Open and Close panna (e.g. 128-357).',
                });
            }

            const betNumber =
                openDigit || closeDigit || openjodiDigit || closejodiDigit ||
                openSinglePanna || closeSinglePanna || openDoublePanna || closeDoublePanna ||
                openTriplePanna || closeTriplePanna ||
                (openHalfSangam && closeHalfSangam ? `${openHalfSangam}-${closeHalfSangam}` : null) ||
                (openFullSangam && closeFullSangam ? `${openFullSangam}-${closeFullSangam}` : null) ||
                openHalfSangam || closeHalfSangam ||
                openFullSangam || closeFullSangam;

            const numberCheck = validateBetNumberForGame(game.name, betNumber);
            if (!numberCheck.valid) {
                return res.status(400).json({ success: false, message: numberCheck.message });
            }

            // Minimum bet amount is 10 for all games
            if(amount < 10){
                return res.status(400).json({ success: false, message: 'Minimum bet amount is 10' });
            }
            
            // 5. Deduct Balance Logic
            let remaining = Number(amount);
            
            // Priority: Bonus -> Winning -> Deposit (or defined business logic)
            // Let's use: Deposit -> Winning (Standard)
            
            if (wallet.depositBalance >= remaining) {
                wallet.depositBalance -= remaining;
                remaining = 0;
            } else {
                remaining -= wallet.depositBalance;
                wallet.depositBalance = 0;
                
                if (wallet.winningBalance >= remaining) {
                    wallet.winningBalance -= remaining;
                    remaining = 0;
                } else {
                    // Should not happen due to check above
                    return res.status(400).json({ success: false, message: 'Wait, Insufficient balance during deduction' }); 
                }
            }

            await wallet.save();

            // 6. Create Bet
            const bet = await BetModel.create({
                userId,
                marketId,
                gameId,
                gameName: game.name,
                openDigit, closeDigit,
                openjodiDigit, closejodiDigit,
                openSinglePanna, closeSinglePanna,
                openDoublePanna, closeDoublePanna,
                openTriplePanna, closeTriplePanna,
                openHalfSangam, closeHalfSangam,
                openFullSangam, closeFullSangam,
                betNumber: String(betNumber),
                session: isSangam ? 'open' : (betSession || resolvedSession),
                amount,
                status: 'PENDING',
                date: moment().utcOffset('+05:30').format('YYYY-MM-DD'),
                time: time
            });

            // 7. Create Transaction
            await WalletTransaction.create({
                walletId: wallet._id,
                userId,
                amount,
                type: 'BET_PLACED',
                title: `Bet Placed on ${market.name} (${game.name})`,
                status: 'SUCCESS',
                description: `Bet ID: ${bet._id}`
            });

            // 8. Handle Referral Bonus on First Bet
            if (user.isFirstBet) {
                user.isFirstBet = false;
                await user.save();

                if (user.referredBy) {
                    const referringUser = await UserModel.findOne({ _id: user.referredBy });
                    if (referringUser) {
                        const referringWallet = await WalletModel.findOne({ userId: referringUser._id });
                        if (referringWallet) {
                            // Fetch referral balance from Company settings
                            const companySettings = await CompanyModel.findOne();
                            const referralBonus = companySettings && companySettings.referralBalance ? Number(companySettings.referralBalance) : 100;

                            // Add to referring user's winning balance
                            referringWallet.winningBalance += referralBonus;
                            await referringWallet.save();

                            // Add to referring user's referral wallet
                            referringUser.referralWallet += referralBonus;
                            await referringUser.save();

                            // Create transaction for referral bonus
                            await WalletTransaction.create({
                                walletId: referringWallet._id,
                                userId: referringUser._id,
                                amount: referralBonus,
                                type: 'REFERRAL_BONUS',
                                title: 'Referral Bonus',
                                status: 'SUCCESS',
                                description: `Referral bonus from user ${user.name || user.mobile}`
                            });
                        }
                    }
                }
            }

            return res.status(201).json({
                success: true,
                message: 'Bet placed successfully',
                data: enrichBetForClient(bet),
            });

        } catch (error) {
            console.error('Place Bet Error:', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get Bet History
    static async getBetHistory(req, res) {
        try {
            const { page = 1, limit = 10, status, userId, date, sortBy = 'createdAt', sortOrder = 'desc', marketId } = req.query;
            const skip = (page - 1) * limit;

            const query = {  };
            // Users only see their own bets; admins can filter by any user.
            if (req.user?.role !== 'ADMIN') query.userId = req.userId;
            else if (userId) query.userId = userId;
            if (status) query.status = status;
            if (marketId) query.marketId = marketId;
            if (date) {
                const startDate = new Date(date);
                startDate.setHours(0, 0, 0, 0);
                const endDate = new Date(startDate);
                endDate.setDate(endDate.getDate() + 1);
                
                query.createdAt = {
                    $gte: startDate,
                    $lt: endDate
                };
            }

            const sortQuery = {};
            sortQuery[sortBy] = sortOrder === 'asc' ? 1 : -1;
            if (sortBy !== 'createdAt') {
                sortQuery.createdAt = -1;
            }

            const bets = await BetModel.find(query)
                .populate('marketId', 'name')
                .populate('gameId', 'name')
                .populate('userId')
                .sort(sortQuery)
                .skip(skip)
                .limit(parseInt(limit));

            const total = await BetModel.countDocuments(query);

            return res.status(200).json({
                success: true,
                message: 'Bet history retrieved',
                data: bets.map(enrichBetForClient),
                pagination: {
                    total,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    totalPages: Math.ceil(total / limit)
                }
            });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Admin: Update Bet (amount and/or bet number, any status)
    static async updateBet(req, res) {
        try {
            const { betId } = req.params;
            const { amount, betNumber } = req.body;

            if (!amount && !betNumber) {
                return res.status(400).json({ success: false, message: 'Provide at least amount or betNumber to update' });
            }

            const bet = await BetModel.findById(betId)
                .populate('marketId')
                .populate('gameId');

            if (!bet) {
                return res.status(404).json({ success: false, message: 'Bet not found' });
            }

            // Validate an edited sangam number before any wallet change.
            let sangamEdit = null;
            if (betNumber && (isHalfSangamGame(bet.gameName) || isFullSangamGame(bet.gameName))) {
                const parsed = parseSangamNumber(betNumber);
                sangamEdit = parsed ? validateSangamBet(bet.gameName, parsed.openPart, parsed.closePart) : null;
                if (!sangamEdit?.valid) {
                    return res.status(400).json({ success: false, message: sangamEdit?.message || 'Enter sangam as Open-Close (e.g. 128-5, 1-357, 128-357).' });
                }
            }

            const wallet = await WalletModel.findOne({ userId: bet.userId });
            if (!wallet) {
                return res.status(404).json({ success: false, message: 'User wallet not found' });
            }

            // --- Step 1: Refund old amount back to wallet (reverse previous deduction) ---
            const oldAmount = bet.amount;
            const oldWinAmount = bet.winAmount || 0;

            // Reverse previous WIN credit if bet was WIN
            if (bet.status === 'WIN' && oldWinAmount > 0) {
                const WalletTransaction = (await import('../models/walletTransaction.model.js')).default;
                // Find and remove previous winning transaction
                const winTxn = await WalletTransaction.findOne({
                    userId: bet.userId,
                    type: 'WINNING',
                    description: { $regex: bet._id.toString() }
                });
                if (winTxn) {
                    wallet.winningBalance = Math.max(0, wallet.winningBalance - oldWinAmount);
                    wallet.totalBalance = wallet.depositBalance + wallet.winningBalance + wallet.bonusBalance + wallet.commissionBalance;
                    await WalletTransaction.findByIdAndDelete(winTxn._id);
                }
            }

            // Refund old bet amount back to deposit balance
            wallet.depositBalance += oldAmount;
            wallet.totalBalance = wallet.depositBalance + wallet.winningBalance + wallet.bonusBalance + wallet.commissionBalance;

            // --- Step 2: Deduct new amount ---
            const newAmount = amount ? Number(amount) : oldAmount;
            if (newAmount < 10) {
                return res.status(400).json({ success: false, message: 'Minimum bet amount is 10' });
            }

            const totalAvailable = wallet.depositBalance + wallet.winningBalance;
            if (totalAvailable < newAmount) {
                return res.status(400).json({ success: false, message: 'User has insufficient balance for this amount' });
            }

            let remaining = newAmount;
            if (wallet.depositBalance >= remaining) {
                wallet.depositBalance -= remaining;
                remaining = 0;
            } else {
                remaining -= wallet.depositBalance;
                wallet.depositBalance = 0;
                wallet.winningBalance -= remaining;
                remaining = 0;
            }
            wallet.totalBalance = wallet.depositBalance + wallet.winningBalance + wallet.bonusBalance + wallet.commissionBalance;
            await wallet.save();

            // --- Step 3: Update bet fields ---
            bet.amount = newAmount;
            bet.winAmount = 0;
            bet.status = 'PENDING'; // reset so winner calculation re-evaluates

            if (betNumber) {
                bet.betNumber = betNumber;
                // Update the specific bet field based on game type
                const gameName = (bet.gameName || '').toLowerCase();
                if (gameName === 'single digit' || gameName === 'single') {
                    if (bet.openDigit) bet.openDigit = betNumber;
                    else if (bet.closeDigit) bet.closeDigit = betNumber;
                } else if (gameName === 'jodi digit' || gameName === 'jodi') {
                    if (bet.openjodiDigit) bet.openjodiDigit = betNumber;
                    else if (bet.closejodiDigit) bet.closejodiDigit = betNumber;
                } else if (gameName.includes('single') && (gameName.includes('pana') || gameName.includes('panna') || gameName.includes('patti'))) {
                    if (bet.openSinglePanna) bet.openSinglePanna = betNumber;
                    else if (bet.closeSinglePanna) bet.closeSinglePanna = betNumber;
                } else if (gameName.includes('double') && (gameName.includes('pana') || gameName.includes('panna') || gameName.includes('patti'))) {
                    if (bet.openDoublePanna) bet.openDoublePanna = betNumber;
                    else if (bet.closeDoublePanna) bet.closeDoublePanna = betNumber;
                } else if (gameName.includes('triple') && (gameName.includes('pana') || gameName.includes('panna') || gameName.includes('patti'))) {
                    if (bet.openTriplePanna) bet.openTriplePanna = betNumber;
                    else if (bet.closeTriplePanna) bet.closeTriplePanna = betNumber;
                } else if (sangamEdit) {
                    const prefix = isHalfSangamGame(gameName) ? 'HalfSangam' : 'FullSangam';
                    bet[`open${prefix}`] = sangamEdit.openPart;
                    bet[`close${prefix}`] = sangamEdit.closePart;
                }
            }

            await bet.save();

            // --- Step 4: Recalculate win/loss if result exists ---
            const ResultModel = (await import('../models/result.model.js')).default;
            const ResultController = (await import('./result.controller.js')).default;

            const result = await ResultModel.findOne({ marketId: bet.marketId, date: bet.date });
            if (result) {
                await ResultController.settleAllSessionsForResult(bet.marketId, bet.date, result, { forceRecalculate: false });
                // Reload bet to get updated status
                const updatedBet = await BetModel.findById(betId);
                return res.status(200).json({
                    success: true,
                    message: 'Bet updated and result recalculated',
                    data: enrichBetForClient(updatedBet)
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Bet updated successfully (no result declared yet)',
                data: enrichBetForClient(bet)
            });

        } catch (error) {
            console.error('Error in updateBet:', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Admin: Get Winners List
    static async getWinnersList(req, res) {
        try {
            const { page = 1, limit = 10, date, marketId, gameId, userId } = req.query;
            const skip = (page - 1) * limit;

            const query = { status: 'WIN' };
            
            if (date) query.date = date; // "YYYY-MM-DD"
            if (marketId) query.marketId = marketId;
            if (gameId) query.gameId = gameId;
            if (userId) query.userId = userId;

            const winners = await BetModel.find(query)
                .populate('userId', 'name phone email username image')
                .populate('marketId', 'name')
                .populate('gameId', 'name')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit));

            const total = await BetModel.countDocuments(query);

            return res.status(200).json({
                success: true,
                message: 'Winners list retrieved successfully',
                data: winners,
                pagination: {
                    total,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    totalPages: Math.ceil(total / limit)
                }
            });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Admin: Winning Prediction (simulate winners before declaring a result)
    static async getWinningPrediction(req, res) {
        try {
            const { date, marketId, session = 'open', number } = req.query;
            if (!date || !marketId || !number) {
                return res.status(400).json({ success: false, message: 'date, marketId, and number are required' });
            }
            const cleanNumber = String(number).trim();
            const is3Digit = /^\d{3}$/.test(cleanNumber);
            const digit = is3Digit
                ? String(cleanNumber.split('').reduce((s, d) => s + Number(d), 0) % 10)
                : cleanNumber.slice(-1);

            const bets = await BetModel.find({
                date,
                marketId,
                status: { $in: ['PENDING', 'WIN', 'LOSS'] },
            }).populate('userId', 'name mobile').populate('gameId', 'name rate').lean();

            const sessionLower = String(session).toLowerCase();
            let totalBidAmount = 0;
            let totalWinningAmount = 0;
            const matched = [];

            for (const b of bets) {
                const enriched = enrichBetForClient(b);
                if (enriched.session && enriched.session !== sessionLower && !(b.gameName || '').toLowerCase().includes('jodi')) {
                    continue;
                }
                totalBidAmount += Number(b.amount || 0);
                const betNum = String(enriched.betNumber || '').trim();
                const gn = (b.gameName || '').toLowerCase();
                let isWin = false;

                if (gn.includes('single') && !gn.includes('pana') && !gn.includes('patti')) {
                    isWin = betNum === digit;
                } else if (gn.includes('jodi')) {
                    isWin = betNum === cleanNumber || (cleanNumber.length === 2 && betNum === cleanNumber);
                } else if (gn.includes('pana') || gn.includes('panna') || gn.includes('patti')) {
                    isWin = betNum === cleanNumber;
                }

                if (isWin) {
                    const rate = Number(b.gameId?.rate || 9.5);
                    const winAmt = Number(b.amount || 0) * rate;
                    totalWinningAmount += winAmt;
                    matched.push({
                        ...enriched,
                        predictedWinAmount: winAmt,
                    });
                }
            }

            return res.status(200).json({
                success: true,
                data: {
                    totalBidAmount,
                    totalWinningAmount,
                    digit,
                    bets: matched,
                },
            });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Admin: Customer Sell Report (points grouped by digit/panna for each game type)
    static async getCustomerSellReport(req, res) {
        try {
            const { date, marketId, gameType = 'All', session } = req.query;
            const query = {};
            if (date) query.date = date;
            if (marketId) query.marketId = marketId;
            if (session && session !== 'All') query.session = String(session).toLowerCase();

            const bets = await BetModel.find(query).lean();
            const grouped = {};

            for (const b of bets) {
                const enriched = enrichBetForClient(b);
                const gName = b.gameName || 'Other';
                if (gameType && gameType !== 'All' && gName.toLowerCase() !== String(gameType).toLowerCase()) {
                    continue;
                }
                const num = String(enriched.betNumber || '').trim();
                if (!num) continue;
                if (!grouped[gName]) grouped[gName] = {};
                grouped[gName][num] = (grouped[gName][num] || 0) + Number(b.amount || 0);
            }

            return res.status(200).json({ success: true, data: grouped });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Admin: Bid Revert (refund active/pending bets for a market + date back to user wallets)
    static async revertBets(req, res) {
        try {
            const { date, marketId } = req.body;
            if (!date || !marketId) {
                return res.status(400).json({ success: false, message: 'date and marketId are required' });
            }

            const bets = await BetModel.find({ date, marketId, status: { $ne: 'REFUND' } });
            if (bets.length === 0) {
                return res.status(404).json({ success: false, message: 'No eligible bets found to revert' });
            }

            let revertedCount = 0;
            let totalRefunded = 0;

            for (const bet of bets) {
                const wallet = await WalletModel.findOne({ userId: bet.userId });
                if (wallet) {
                    wallet.depositBalance += Number(bet.amount || 0);
                    await wallet.save();
                    await WalletTransaction.create({
                        walletId: wallet._id,
                        userId: bet.userId,
                        amount: Number(bet.amount || 0),
                        type: 'REFUND',
                        title: 'Bid Reverted by Admin',
                        status: 'SUCCESS',
                        description: `Refund for ${bet.gameName} (${bet.date})`,
                    });
                }
                bet.status = 'REFUND';
                bet.winAmount = 0;
                await bet.save();
                revertedCount += 1;
                totalRefunded += Number(bet.amount || 0);
            }

            return res.status(200).json({
                success: true,
                message: `Reverted ${revertedCount} bets (₹${totalRefunded} refunded)`,
                data: { revertedCount, totalRefunded },
            });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Admin: Bid Win Report Summary
    static async getBidWinSummary(req, res) {
        try {
            const { date, marketId } = req.query;
            const query = {};
            if (date) query.date = date;
            if (marketId) query.marketId = marketId;

            const bets = await BetModel.find(query)
                .populate('userId', 'name mobile')
                .populate('marketId', 'name')
                .populate('gameId', 'name')
                .sort({ createdAt: -1 })
                .lean();

            const enrichedBets = bets.map(enrichBetForClient);
            const winningBets = enrichedBets.filter(b => b.status === 'WIN');
            const totalBidAmount = enrichedBets.reduce((s, b) => s + Number(b.amount || 0), 0);
            const totalWinAmount = winningBets.reduce((s, b) => s + Number(b.winAmount || 0), 0);
            const totalProfitAmount = totalBidAmount - totalWinAmount;

            return res.status(200).json({
                success: true,
                data: {
                    totalBidAmount,
                    totalWinAmount,
                    totalProfitAmount,
                    bets: enrichedBets,
                    winningBets,
                },
            });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Admin: Transfer Point Report
    static async getTransferPointReport(req, res) {
        try {
            const { date } = req.query;
            const query = { type: { $in: ['COMMISSION', 'BONUS', 'REFERRAL_BONUS'] } };
            if (date) {
                const start = new Date(`${date}T00:00:00.000Z`);
                const end = new Date(`${date}T23:59:59.999Z`);
                query.createdAt = { $gte: start, $lte: end };
            }
            const txns = await WalletTransaction.find(query)
                .populate('userId', 'name mobile')
                .sort({ createdAt: -1 })
                .lean();

            const totalAmount = txns.reduce((s, t) => s + Number(t.amount || 0), 0);
            return res.status(200).json({ success: true, data: { totalAmount, transactions: txns } });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Admin: Clear Data older than dateTo
    static async clearOldData(req, res) {
        try {
            const { dateTo } = req.body;
            if (!dateTo) {
                return res.status(400).json({ success: false, message: 'dateTo is required' });
            }
            const cutoff = new Date(`${dateTo}T23:59:59.999Z`);
            const [betsRes, txnsRes] = await Promise.all([
                BetModel.deleteMany({ createdAt: { $lte: cutoff } }),
                WalletTransaction.deleteMany({ createdAt: { $lte: cutoff } }),
            ]);
            return res.status(200).json({
                success: true,
                message: `Cleared ${betsRes.deletedCount} bets and ${txnsRes.deletedCount} transactions up to ${dateTo}`,
                data: { deletedBets: betsRes.deletedCount, deletedTransactions: txnsRes.deletedCount },
            });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Admin: Export Bid or Wallet History as JSON for CSV download
    static async exportHistory(req, res) {
        try {
            const { type = 'bids', dateTo } = req.query;
            const query = dateTo ? { createdAt: { $lte: new Date(`${dateTo}T23:59:59.999Z`) } } : {};

            if (type === 'wallet') {
                const txns = await WalletTransaction.find(query)
                    .populate('userId', 'name mobile email')
                    .sort({ createdAt: -1 })
                    .limit(5000)
                    .lean();
                return res.status(200).json({ success: true, data: txns });
            }

            const bets = await BetModel.find(query)
                .populate('userId', 'name mobile')
                .populate('marketId', 'name')
                .sort({ createdAt: -1 })
                .limit(5000)
                .lean();
            return res.status(200).json({ success: true, data: bets.map(enrichBetForClient) });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default BetController;
