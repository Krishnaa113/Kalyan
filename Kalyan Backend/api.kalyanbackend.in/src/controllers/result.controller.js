import ResultModel from '../models/result.model.js';
import MarketModel from '../models/market.model.js';
import BetModel from '../models/bet.model.js';
import WalletModel from '../models/wallet.model.js';
import WalletTransaction from '../models/walletTransaction.model.js';
import GameModel from '../models/game.model.js';
import moment from 'moment';
import CompanyModel from '../models/company.model.js';
import { getMarketRateGroup, getPayoutMultiplier, calculateWinAmount } from '../utils/payout.helper.js';
import {
    parseHalfSangam,
    isHalfSangamWin,
    getHalfSangamResultDisplay,
} from '../utils/halfSangam.helper.js';

class ResultController {

    static normalizeJodiValue(value) {
        const digits = String(value ?? '').replace(/\D/g, '');
        if (digits.length < 2) return null;
        return digits.slice(-2).padStart(2, '0');
    }

    static getBetNumberForSession(bet, session) {
        const sessionLower = (bet.session || '').toLowerCase();
        const legacy = (fieldValue, expectedSession) =>
            fieldValue || (sessionLower === expectedSession.toLowerCase() && bet.betNumber ? bet.betNumber : null);

        if (ResultController.isJodiDigitGameName(bet.gameName)) {
            if (session !== 'JODI') return null;
            return bet.openjodiDigit || bet.closejodiDigit || bet.betNumber || null;
        }

        if (session === 'OPEN') {
            if (ResultController.isSingleDigitGameName(bet.gameName)) return legacy(bet.openDigit, 'open');
            if (ResultController.isSinglePanaGameName(bet.gameName)) return legacy(bet.openSinglePanna, 'open');
            if (ResultController.isDoublePanaGameName(bet.gameName)) return legacy(bet.openDoublePanna, 'open');
            if (ResultController.isTriplePanaGameName(bet.gameName)) return legacy(bet.openTriplePanna, 'open');
            if (ResultController.isHalfSangamGameName(bet.gameName)) return bet.openHalfSangam || null;
            if (ResultController.isFullSangamGameName(bet.gameName)) return bet.openFullSangam || null;
        }

        if (session === 'CLOSE') {
            if (ResultController.isSingleDigitGameName(bet.gameName)) return legacy(bet.closeDigit, 'close');
            if (ResultController.isSinglePanaGameName(bet.gameName)) return legacy(bet.closeSinglePanna, 'close');
            if (ResultController.isDoublePanaGameName(bet.gameName)) return legacy(bet.closeDoublePanna, 'close');
            if (ResultController.isTriplePanaGameName(bet.gameName)) return legacy(bet.closeTriplePanna, 'close');
            if (ResultController.isHalfSangamGameName(bet.gameName)) return bet.closeHalfSangam || null;
            if (ResultController.isFullSangamGameName(bet.gameName)) return bet.closeFullSangam || null;
        }

        return null;
    }

    static normalizeGameName(name) {
        return (name || '').toLowerCase().trim();
    }

    static isSingleDigitGameName(name) {
        const n = ResultController.normalizeGameName(name);
        return n === 'single digit' || n === 'single';
    }

    static isJodiDigitGameName(name) {
        const n = ResultController.normalizeGameName(name);
        return n === 'jodi digit' || n === 'jodi';
    }

    static isSinglePanaGameName(name) {
        const n = ResultController.normalizeGameName(name);
        return (
            n.includes('single') &&
            (n.includes('pana') || n.includes('panna') || n.includes('patti'))
        );
    }

    static isDoublePanaGameName(name) {
        const n = ResultController.normalizeGameName(name);
        if (n.includes('jodi') || n.includes('triple')) return false;
        return (
            n === 'double' ||
            (n.includes('double') &&
                (n.includes('pana') || n.includes('panna') || n.includes('patti')))
        );
    }

    static isTriplePanaGameName(name) {
        const n = ResultController.normalizeGameName(name);
        return (
            n.includes('triple') &&
            (n.includes('pana') || n.includes('panna') || n.includes('patti'))
        );
    }

    /** Key used on the admin Game Rates pages (company.gameRates[group][key]). */
    static getRateKey(name) {
        if (ResultController.isSingleDigitGameName(name)) return 'singleDigit';
        if (ResultController.isJodiDigitGameName(name)) return 'jodiDigit';
        if (ResultController.isSinglePanaGameName(name)) return 'singlePana';
        if (ResultController.isDoublePanaGameName(name)) return 'doublePana';
        if (ResultController.isTriplePanaGameName(name)) return 'triplePana';
        if (ResultController.isHalfSangamGameName(name)) return 'halfSangam';
        if (ResultController.isFullSangamGameName(name)) return 'fullSangam';
        return null;
    }

    static isHalfSangamGameName(name) {
        const n = ResultController.normalizeGameName(name);
        return n.includes('half') && n.includes('sangam');
    }

    static isFullSangamGameName(name) {
        const n = ResultController.normalizeGameName(name);
        return n.includes('full') && n.includes('sangam');
    }

    // ===== Common Helper =====
    static getDigitFromPana(pana) {
        let sum = 0;
        for (let i = 0; i < pana.length; i++) {
            if (!isNaN(parseInt(pana[i]))) {
                sum += parseInt(pana[i]);
            }
        }
        return (sum % 10).toString();
    }

    // ================= DECLARE RESULT (ADMIN) =================

    static async declareResult(req, res) {
        try {
            const { date } = req.body;

            if(!date){
                return res.status(400).json({
                    success: false,
                    message: 'Date is required'
                });
            }

            const existingResult = await ResultModel.findOne({ date });

            if(existingResult){
                return res.status(400).json({
                    success: false,
                    message: 'Result already declared for this date'
                });
            }

            // Sync results from external API
            const ResultService = (await import('../services/result.service.js')).default;
            await ResultService.syncExternalResults();

            // Get results after auto declaration
            const results = await ResultModel.find({ date })
                .populate('marketId', 'name');

            return res.status(200).json({
                success: true,
                message: 'Result declared and winners updated successfully',
                data: results
            });

        } catch (error) {
            console.error('Error Declaring Result:', error);
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // ================= WINNER CALCULATION =================
    // forceRecalculate=true → also re-evaluate bets already marked WIN/LOSS (used when result is updated)
   
    static async calculateWinners(marketId, date, session, resultValue, forceRecalculate = false) {
        try {
            // Get market details
            const market = await MarketModel.findById(marketId);
            if (!market) {
                console.error('Market not found:', marketId);
                return;
            }

            // Payout comes from admin Game Rates for this market's group ("10 → 100" = bet ₹10, win ₹100).
            const company = await CompanyModel.findOne().lean();
            const defaultRates = CompanyModel.schema.path('gameRates')?.options?.default;
            const rateGroup = getMarketRateGroup(market);
            const getGameRate = (gameName) =>
                getPayoutMultiplier(company?.gameRates, defaultRates, rateGroup, ResultController.getRateKey(gameName));

            // Build query for bets
            let query = {
                marketId
            };

            // If forceRecalculate is true, include WIN bets to reprocess wallet updates
            if (forceRecalculate) {
                query.status = { $in: ['PENDING', 'WIN', 'LOSS'] };
            } else {
                query.status = 'PENDING';
            }

            // Special handling for Disawar/Gali/all satta markets (displayGroup === 'disawar')
            if (market.displayGroup === 'disawar') {
                // Parse the close time from market's closeTime
                let closeTime;
                if (market.closeTime && market.closeTime.includes(' ')) {
                    // Format: "2026-03-22 04:30:00" - extract time part
                    closeTime = market.closeTime.split(' ')[1];
                } else {
                    closeTime = market.closeTime || '00:00:00';
                }
                
                // For Disawar market, only include bets that were placed before the close time
                // AND are either from the same date OR from previous date(s)
                const resultDate = date;
                const oneDayBefore = moment(date).subtract(1, 'days').format('YYYY-MM-DD');
                
                // Include bets from:
                // 1. The result date (if it's not today OR if it's today but before close time)
                // 2. Previous dates (for Disawar, results can affect multiple dates)
                query.$or = [
                    { date: resultDate, time: { $lte: closeTime } },
                    { date: oneDayBefore } // Include all bets from previous date
                ];
                
            } else {
                // Match bet.date and also pending bets placed on this IST day (legacy UTC date bug).
                const dayStart = moment(date).utcOffset('+05:30').startOf('day').toDate();
                const dayEnd = moment(date).utcOffset('+05:30').endOf('day').toDate();
                query.$or = [
                    { date },
                    {
                        date: { $ne: date },
                        status: 'PENDING',
                        createdAt: { $gte: dayStart, $lte: dayEnd },
                    },
                ];
            }

            const bets = await BetModel.find(query);

            for (const bet of bets) {
                let isWin = false;
                let winAmount = 0;

                // OPEN session winner calculation
                if (session === 'OPEN') {
                    const openPana = resultValue && typeof resultValue === 'object' ? resultValue.single : resultValue;
                    const openDigit = resultValue && typeof resultValue === 'object' && resultValue.digit ? resultValue.digit : (openPana ? this.getDigitFromPana(openPana) : null);
                    const betValue = ResultController.getBetNumberForSession(bet, 'OPEN');

                    if (ResultController.isSingleDigitGameName(bet.gameName)) {
                        if (openDigit && betValue === openDigit) isWin = true;
                    } else if (ResultController.isSinglePanaGameName(bet.gameName)) {
                        if (openPana && betValue === openPana) isWin = true;
                    } else if (ResultController.isDoublePanaGameName(bet.gameName)) {
                        if (openPana && betValue === openPana) isWin = true;
                    } else if (ResultController.isTriplePanaGameName(bet.gameName)) {
                        if (openPana && betValue === openPana) isWin = true;
                    }
                }

                // CLOSE session winner calculation
                else if (session === 'CLOSE') {
                    const closePana = resultValue && typeof resultValue === 'object' ? resultValue.single : resultValue;
                    const closeDigit = resultValue && typeof resultValue === 'object' && resultValue.digit ? resultValue.digit : (closePana ? this.getDigitFromPana(closePana) : null);
                    const betValue = ResultController.getBetNumberForSession(bet, 'CLOSE');

                    if (!closeDigit && !closePana) {
                        continue;
                    }

                    if (ResultController.isSingleDigitGameName(bet.gameName)) {
                        if (closeDigit && betValue === closeDigit) isWin = true;
                    } else if (ResultController.isSinglePanaGameName(bet.gameName)) {
                        if (closePana && betValue === closePana) isWin = true;
                    } else if (ResultController.isDoublePanaGameName(bet.gameName)) {
                        if (closePana && betValue === closePana) isWin = true;
                    } else if (ResultController.isTriplePanaGameName(bet.gameName)) {
                        if (closePana && betValue === closePana) isWin = true;
                    }
                }

                // JODI session winner calculation
                else if (session === 'JODI') {
                    const resultJodi = ResultController.normalizeJodiValue(resultValue);
                    if (!resultJodi) {
                        continue;
                    }
                    if (ResultController.isJodiDigitGameName(bet.gameName)) {
                        const betJodi = ResultController.normalizeJodiValue(
                            ResultController.getBetNumberForSession(bet, 'JODI')
                        );
                        if (betJodi && betJodi === resultJodi) {
                            isWin = true;
                        }
                    }
                }

                // HALF_SANGAM: Open Panna + Close Ank, or Open Ank + Close Panna
                else if (session === 'HALF_SANGAM') {
                    if (ResultController.isHalfSangamGameName(bet.gameName)) {
                        // Old 0–27 "digit sum" bets are not valid any more: leave them PENDING for refund.
                        if (!parseHalfSangam(bet.openHalfSangam, bet.closeHalfSangam).valid) continue;
                        isWin = isHalfSangamWin(bet.openHalfSangam, bet.closeHalfSangam, resultValue);
                    }
                }

                // FULL_SANGAM session winner calculation
                else if (session === 'FULL_SANGAM') {
                    const { openPana, closePana } = resultValue;
                    if (ResultController.isFullSangamGameName(bet.gameName)) {
                        if (bet.openFullSangam === openPana && bet.closeFullSangam === closePana) {
                            isWin = true;
                        }
                    }
                }

                // Determine what result number to store based on game type and session
                let resultToStore = null;
                if (session === 'OPEN') {
                    if (ResultController.isSingleDigitGameName(bet.gameName)) {
                        const openDigit = resultValue && typeof resultValue === 'object' && resultValue.digit ? resultValue.digit : (resultValue ? this.getDigitFromPana(resultValue) : null);
                        resultToStore = openDigit;
                    } else if (ResultController.isSinglePanaGameName(bet.gameName) || ResultController.isDoublePanaGameName(bet.gameName) || ResultController.isTriplePanaGameName(bet.gameName)) {
                        resultToStore = resultValue && typeof resultValue === 'object' ? resultValue.single : resultValue;
                    }
                } else if (session === 'CLOSE') {
                    if (ResultController.isSingleDigitGameName(bet.gameName)) {
                        const closeDigit = resultValue && typeof resultValue === 'object' && resultValue.digit ? resultValue.digit : (resultValue ? this.getDigitFromPana(resultValue) : null);
                        resultToStore = closeDigit;
                    } else if (ResultController.isSinglePanaGameName(bet.gameName) || ResultController.isDoublePanaGameName(bet.gameName) || ResultController.isTriplePanaGameName(bet.gameName)) {
                        resultToStore = resultValue && typeof resultValue === 'object' ? resultValue.single : resultValue;
                    }
                } else if (session === 'JODI') {
                    resultToStore = ResultController.normalizeJodiValue(resultValue);
                } else if (session === 'HALF_SANGAM') {
                    resultToStore = getHalfSangamResultDisplay(resultValue);
                } else if (session === 'FULL_SANGAM') {
                    resultToStore = resultValue?.openPana && resultValue?.closePana ? `${resultValue.openPana}-${resultValue.closePana}` : null;
                }

                // Update bet status and process winnings
                if (isWin) {
                    winAmount = calculateWinAmount(bet.amount, getGameRate(bet.gameName));
                    
                    // Check if bet is already marked as WIN (in case of force recalculate)
                    const wasAlreadyWin = bet.status === 'WIN';
                    bet.status = 'WIN';
                    bet.winAmount = winAmount;
                    if (resultToStore) bet.resultNumber = resultToStore;
                    await bet.save();

                    // Credit winnings to wallet
                    try {
                        const wallet = await WalletModel.findOne({ userId: bet.userId });
                        
                        if (wallet) {
                            // Check if transaction already exists for this bet
                            const existingTransaction = await WalletTransaction.findOne({
                                userId: bet.userId,
                                type: 'WINNING',
                                description: { $regex: bet._id.toString() }
                            });
                            
                            if (!existingTransaction) {
                                wallet.winningBalance += winAmount;
                                wallet.totalBalance = wallet.depositBalance + wallet.winningBalance + wallet.bonusBalance + wallet.commissionBalance;
                                await wallet.save();

                                // Create transaction record
                                await WalletTransaction.create({
                                    walletId: wallet._id,
                                    userId: bet.userId,
                                    amount: winAmount,
                                    type: 'WINNING',
                                    title: 'Winning Amount',
                                    status: 'SUCCESS',
                                    description: `Game winning amount credited for ${bet.gameName} on ${market.name} (Bet ID: ${bet._id})`
                                });
                            }
                        }
                    } catch (walletError) {
                        console.error('Failed to update wallet for user', bet.userId, walletError);
                    }
                } else {
                    const shouldMarkLoss = this.shouldMarkLoss(bet, session);
                    if (shouldMarkLoss) {
                        bet.status = 'LOSS';
                        bet.winAmount = 0;
                        if (resultToStore) bet.resultNumber = resultToStore;
                        await bet.save();
                        console.log(`[LOSS] Bet ${bet._id} - Game: ${bet.gameName}, Amount: ${bet.amount}, Result: ${resultToStore}`);
                    }
                }
            }

            console.log(`[calculateWinners] Completed for market ${marketId}, session ${session}, processed ${bets.length} bets`);

        } catch (error) {
            console.error('Error in Winner Calculation:', error);
        }
    }

    // Helper to determine if bet should be marked as LOSS for this session
    static betParticipatesInSession(bet, session) {
        if (session === 'FULL_SANGAM') {
            return !!(bet.openFullSangam && bet.closeFullSangam);
        }
        if (session === 'HALF_SANGAM') {
            return !!(bet.openHalfSangam || bet.closeHalfSangam);
        }
        return !!ResultController.getBetNumberForSession(bet, session);
    }

    static shouldMarkLoss(bet, session) {
        if (!ResultController.betParticipatesInSession(bet, session)) {
            return false;
        }

        if (
            ResultController.isSingleDigitGameName(bet.gameName) ||
            ResultController.isSinglePanaGameName(bet.gameName) ||
            ResultController.isDoublePanaGameName(bet.gameName) ||
            ResultController.isTriplePanaGameName(bet.gameName)
        ) {
            return session === 'OPEN' || session === 'CLOSE';
        }

        if (ResultController.isJodiDigitGameName(bet.gameName)) {
            return session === 'JODI';
        }

        if (ResultController.isHalfSangamGameName(bet.gameName)) {
            return session === 'HALF_SANGAM';
        }
        if (ResultController.isFullSangamGameName(bet.gameName)) {
            return session === 'FULL_SANGAM';
        }
        return false;
    }

    /** { openPana, openDigit, closePana, closeDigit } once both open and close pannas are declared. */
    static getHalfSangamResultParts(result) {
        const openPana = result?.openResult?.single;
        const closePana = result?.closeResult?.single;
        // Skip placeholders like "***" until both pannas are really declared.
        if (!/^\d{3}$/.test(String(openPana ?? '')) || !/^\d{3}$/.test(String(closePana ?? ''))) return null;
        return {
            openPana,
            openDigit: result.openResult.digit || ResultController.getDigitFromPana(openPana),
            closePana,
            closeDigit: result.closeResult.digit || ResultController.getDigitFromPana(closePana),
        };
    }

    static async settleAllSessionsForResult(marketId, date, result, { forceRecalculate = false } = {}) {
        if (!result) return;

        if (result.openResult) {
            await ResultController.calculateWinners(marketId, date, 'OPEN', result.openResult, forceRecalculate);
        }
        if (result.closeResult && (result.closeResult.digit || result.closeResult.single)) {
            await ResultController.calculateWinners(marketId, date, 'CLOSE', result.closeResult, forceRecalculate);
        }
        if (result.jodiDigit) {
            const normalizedJodi = ResultController.normalizeJodiValue(result.jodiDigit);
            if (normalizedJodi) {
                await ResultController.calculateWinners(marketId, date, 'JODI', normalizedJodi, forceRecalculate);
            }
        }
        if (result.openResult && result.closeResult
            && (result.closeResult.digit || result.closeResult.single)) {
            await ResultController.calculateWinners(marketId, date, 'FULL_SANGAM', {
                openPana: result.openResult.single,
                closePana: result.closeResult.single,
            }, forceRecalculate);
        }
        const halfSangamResult = ResultController.getHalfSangamResultParts(result);
        if (halfSangamResult) {
            await ResultController.calculateWinners(marketId, date, 'HALF_SANGAM', halfSangamResult, forceRecalculate);
        }
    }

    // ================= GET RESULTS =================
    static async getResults(req, res) {
        try {
            const { date, marketId } = req.query;
            const query = {};
            if (date) query.date = { $lte: date };
            if (marketId) query.marketId = marketId;

            const rawResults = await ResultModel.find(query)
                .sort({ date: -1, updatedAt: -1 })
                .populate('marketId', 'name displayGroup');

            let results = rawResults;

            // For a selected date, align admin with app by showing latest result available
            // for each market up to that date (includes closed markets not yet declared today).
            if (date && !marketId) {
                const seen = new Set();
                results = [];
                for (const item of rawResults) {
                    const id = item?.marketId?._id?.toString();
                    if (!id || seen.has(id)) continue;
                    seen.add(id);
                    results.push(item);
                }
            } else if (date && marketId) {
                results = rawResults.slice(0, 1);
            }

            return res.status(200).json({
                success: true,
                data: results
            });

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // ================= MANUAL DECLARE RESULT (Create or Update) =================
    static async manualDeclareResult(req, res) {
        try {
            const { 
                marketId, date, 
                singleDigit, jodiDigit,
                singlePana, doublePana, triplePana,
                halfSangam, fullSangam
            } = req.body;

            if (!marketId || !date) {
                return res.status(400).json({
                    success: false,
                    message: 'marketId and date are required'
                });
            }

            const market = await MarketModel.findById(marketId);
            if (!market) {
                return res.status(404).json({
                    success: false,
                    message: 'Market not found'
                });
            }

            // Find existing result or create a new one
            let result = await ResultModel.findOne({ marketId, date });
            const isUpdate = !!result;  // true = updating an existing result

            if (!result) {
                result = new ResultModel({ marketId, date });
            }

            // ── If updating, reset all existing WIN/LOSS bets to PENDING ──
            if (isUpdate) {
                // Check if this is Disawar/Gali/satta market (displayGroup === 'disawar')
                if (market.displayGroup === 'disawar') {
                    // Parse close time from market's closeTime
                    let closeTime;
                    if (market.closeTime && market.closeTime.includes(' ')) {
                        closeTime = market.closeTime.split(' ')[1];
                    } else {
                        closeTime = market.closeTime || '00:00:00';
                    }
                    
                    // For Disawar: Reset bets from current date (before close time) AND previous date
                    const previousDate = moment(date).subtract(1, 'days').format('YYYY-MM-DD');
                    
                    // Reset bets from current date (before close time)
                    await BetModel.updateMany(
                        { 
                            marketId, 
                            date: date, 
                            time: { $lte: closeTime },
                            status: { $in: ['WIN', 'LOSS'] } 
                        },
                        { $set: { status: 'PENDING', winAmount: 0 } }
                    );
                    
                    // Reset bets from previous date (all bets from previous date)
                    await BetModel.updateMany(
                        { 
                            marketId, 
                            date: previousDate,
                            status: { $in: ['WIN', 'LOSS'] } 
                        },
                        { $set: { status: 'PENDING', winAmount: 0 } }
                    );
                    
                    console.log(`[ManualDeclare] Reset Disawar bets to PENDING for market ${marketId}`);
                    console.log(`[ManualDeclare] - Date ${date} (time <= ${closeTime})`);
                    console.log(`[ManualDeclare] - Previous date ${previousDate} (all bets)`);
                    
                } else {
                    // For other markets: simple date-based reset
                    await BetModel.updateMany(
                        { marketId, date, status: { $in: ['WIN', 'LOSS'] } },
                        { $set: { status: 'PENDING', winAmount: 0 } }
                    );
                    console.log(`[ManualDeclare] Reset bets to PENDING for market ${marketId} on ${date}`);
                }
            }

            // Helper to safely split and get part by index (handles "open-close" format)
            const getPart = (str, index) => {
                if (!str) return null;
                const parts = str.includes('-') ? str.split('-') : [str];
                return parts[index] && parts[index] !== '*' ? parts[index].trim() : null;
            };

            const openSinglePana  = singlePana ? getPart(singlePana, 0) : null;
            const closeSinglePana = singlePana ? getPart(singlePana, 1) : null;

            const openDoublePana  = doublePana ? getPart(doublePana, 0) : null;
            const closeDoublePana = doublePana ? getPart(doublePana, 1) : null;

            const openTriplePana  = triplePana ? getPart(triplePana, 0) : null;
            const closeTriplePana = triplePana ? getPart(triplePana, 1) : null;

            const openDigitStr  = singleDigit ? getPart(singleDigit, 0) : null;
            const closeDigitStr = singleDigit ? getPart(singleDigit, 1) : null;

            let derivedOpenDigit = openDigitStr;
            let derivedCloseDigit = closeDigitStr;
            if ((!derivedOpenDigit || !derivedCloseDigit) && jodiDigit && /^\d{2}$/.test(String(jodiDigit).trim())) {
                const jodi = String(jodiDigit).trim();
                derivedOpenDigit = derivedOpenDigit || jodi[0];
                derivedCloseDigit = derivedCloseDigit || jodi[1];
            }

            // Build / update OPEN result object
            let hasOpen = false;
            if (openSinglePana || derivedOpenDigit) {
                result.openResult = {
                    single: openSinglePana,
                    double: openDoublePana || openSinglePana,
                    triple: openTriplePana || openSinglePana,
                    digit:  derivedOpenDigit || (openSinglePana ? ResultController.getDigitFromPana(openSinglePana) : null)
                };
                result.markModified('openResult');
                hasOpen = true;
            }

            // Build / update CLOSE result object
            let hasClose = false;
            if (closeSinglePana || derivedCloseDigit) {
                result.closeResult = {
                    single: closeSinglePana,
                    double: closeDoublePana || closeSinglePana,
                    triple: closeTriplePana || closeSinglePana,
                    digit:  derivedCloseDigit || (closeSinglePana ? ResultController.getDigitFromPana(closeSinglePana) : null)
                };
                result.markModified('closeResult');
                hasClose = true;
            }

            // Set the combined display fields
            if (singleDigit !== undefined) result.singleDigit = singleDigit;
            else if (derivedOpenDigit && derivedCloseDigit) {
                result.singleDigit = `${derivedOpenDigit}-${derivedCloseDigit}`;
            }
            if (jodiDigit   !== undefined) result.jodiDigit   = jodiDigit;
            if (singlePana  !== undefined) result.singlePana = singlePana;
            if (halfSangam === undefined) {
                const computed = getHalfSangamResultDisplay(ResultController.getHalfSangamResultParts(result) || {});
                if (computed) result.halfSangam = computed;
            }
            if (doublePana  !== undefined) result.doublePana  = doublePana;
            if (triplePana  !== undefined) result.triplePana  = triplePana;
            if (halfSangam  !== undefined) result.halfSangam  = halfSangam;
            if (fullSangam  !== undefined) result.fullSangam  = fullSangam;

            if (!hasOpen && !hasClose &&
                singleDigit === undefined && jodiDigit === undefined &&
                singlePana  === undefined && doublePana === undefined &&
                triplePana  === undefined && halfSangam === undefined &&
                fullSangam  === undefined) {
                return res.status(400).json({
                    success: false,
                    message: 'No result data provided'
                });
            }

            await result.save();

            // Update market's display result fields
            if (result.openResult)  market.openResult  = JSON.stringify(result.openResult);
            if (result.closeResult) market.closeResult = JSON.stringify(result.closeResult);
            if (result.jodiDigit)   market.jodiResult  = result.jodiDigit;
            market.result = result._id;
            await market.save();

            // ── Recalculate winners for all applicable sessions ──
            await ResultController.settleAllSessionsForResult(
                market._id,
                date,
                result,
                { forceRecalculate: isUpdate }
            );

            return res.status(200).json({
                success: true,
                message: isUpdate
                    ? 'Result updated and bets recalculated successfully'
                    : 'Result declared successfully',
                data: result
            });

        } catch (error) {
            console.error('Error in Manual Declare Result:', error);
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // ================= RE-CALCULATE WINNERS FOR EXISTING RESULTS =================
    static async recalculateWinners(req, res) {
        try {
            const { marketId, date } = req.body;

            if (!marketId || !date) {
                return res.status(400).json({
                    success: false,
                    message: 'marketId and date are required'
                });
            }

            const result = await ResultModel.findOne({ marketId, date });
            if (!result) {
                return res.status(404).json({
                    success: false,
                    message: 'Result not found for this market and date'
                });
            }

            const market = await MarketModel.findById(marketId);
            if (!market) {
                return res.status(404).json({
                    success: false,
                    message: 'Market not found'
                });
            }

            // Reset all WIN/LOSS bets to PENDING for this market and date
            if (market.displayGroup === 'disawar') {
                // Disawar special handling
                let closeTime;
                if (market.closeTime && market.closeTime.includes(' ')) {
                    closeTime = market.closeTime.split(' ')[1];
                } else {
                    closeTime = market.closeTime || '00:00:00';
                }
                
                const previousDate = moment(date).subtract(1, 'days').format('YYYY-MM-DD');
                
                await BetModel.updateMany(
                    { 
                        marketId, 
                        date: date, 
                        time: { $lte: closeTime },
                        status: { $in: ['WIN', 'LOSS'] } 
                    },
                    { $set: { status: 'PENDING', winAmount: 0 } }
                );
                
                await BetModel.updateMany(
                    { 
                        marketId, 
                        date: previousDate,
                        status: { $in: ['WIN', 'LOSS'] } 
                    },
                    { $set: { status: 'PENDING', winAmount: 0 } }
                );
            } else {
                await BetModel.updateMany(
                    { marketId, date, status: { $in: ['WIN', 'LOSS'] } },
                    { $set: { status: 'PENDING', winAmount: 0 } }
                );
            }

            // Re-calculate winners for all sessions
            await ResultController.settleAllSessionsForResult(market._id, date, result, { forceRecalculate: true });

            return res.status(200).json({
                success: true,
                message: 'Winners re-calculated successfully'
            });

        } catch (error) {
            console.error('Error in Re-calculate Winners:', error);
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // ================= TRUSTOPE WEBHOOK (PUBLIC) =================
    static async receiveTrustopeWebhook(req, res) {
        try {
            const ResultService = (await import('../services/result.service.js')).default;
            const result = await ResultService.applyTrustopePayload(req.body || {});

            if (!result.success) {
                return res.status(404).json(result);
            }

            return res.status(200).json({
                success: true,
                message: result.updated
                    ? `Result updated for ${result.market}`
                    : `Result already up to date for ${result.market}`,
                data: result,
            });
        } catch (error) {
            console.error('Trustope webhook error:', error);
            return res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }

    // ================= SYNC EXTERNAL RESULTS (ADMIN) =================
    static async syncExternalResults(req, res) {
        try {
            const ResultService = (await import('../services/result.service.js')).default;
            const result = await ResultService.syncExternalResults();

            if (!result.success) {
                return res.status(400).json({
                    success: false,
                    message: result.message || 'Failed to sync external results',
                });
            }

            return res.status(200).json({
                success: true,
                message: result.message,
                data: {
                    updated: result.updated,
                    skipped: result.skipped,
                },
            });
        } catch (error) {
            console.error('Error syncing external results:', error);
            return res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    }

    // ================= DELETE / CLEAR RESULT SESSION (ADMIN) =================
    static async deleteResultSession(req, res) {
        try {
            const { resultId } = req.params;
            const session = String(req.query.session || 'all').toLowerCase();

            const result = await ResultModel.findById(resultId);
            if (!result) {
                return res.status(404).json({ success: false, message: 'Result not found' });
            }

            const market = await MarketModel.findById(result.marketId);

            if (session === 'open') {
                result.openResult = undefined;
                result.singleDigit = undefined;
                result.jodiDigit = undefined;
                await result.save();
                if (market) {
                    market.openResult = null;
                    market.jodiResult = null;
                    await market.save();
                }
                await BetModel.updateMany(
                    { marketId: result.marketId, date: result.date, session: 'open', status: { $in: ['WIN', 'LOSS'] } },
                    { $set: { status: 'PENDING', winAmount: 0, resultNumber: null } }
                );
            } else if (session === 'close') {
                result.closeResult = undefined;
                result.jodiDigit = undefined;
                await result.save();
                if (market) {
                    market.closeResult = null;
                    market.jodiResult = null;
                    await market.save();
                }
                await BetModel.updateMany(
                    { marketId: result.marketId, date: result.date, session: 'close', status: { $in: ['WIN', 'LOSS'] } },
                    { $set: { status: 'PENDING', winAmount: 0, resultNumber: null } }
                );
            } else {
                await ResultModel.findByIdAndDelete(resultId);
                if (market) {
                    market.openResult = null;
                    market.closeResult = null;
                    market.jodiResult = null;
                    market.result = undefined;
                    await market.save();
                }
                await BetModel.updateMany(
                    { marketId: result.marketId, date: result.date, status: { $in: ['WIN', 'LOSS'] } },
                    { $set: { status: 'PENDING', winAmount: 0, resultNumber: null } }
                );
            }

            return res.status(200).json({ success: true, message: 'Result cleared successfully' });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // ================= SYNC / DECLARE RESULTS VIA EXTERNAL API =================
    // Results are only declared when the external API provides them or when admin manually inputs them.
    static async autoDeclareResults() {
        try {
            console.log('[Result] Triggering external API result sync...');
            const ResultService = (await import('../services/result.service.js')).default;
            return await ResultService.syncExternalResults();
        } catch (error) {
            console.error('[Result] Error in external API sync:', error);
            return { success: false, message: error.message };
        }
    }
}


export default ResultController;