
import MarketFromModel from '../models/market.model.js';
import BetModel from '../models/bet.model.js';
import { validateMarket, validateMarketUpdate } from '../validators/market.validator.js';
import bannersModel from '../models/banners.model.js';
import {
    MARKET1_NAMES,
    MARKET2_NAMES,
    resolveMarketDisplayGroup,
    isHomeExcludedMarket,
    isHiddenAppMarket,
} from '../constants/marketGroups.js';
import { appendResultFields, resolveMarketResultForDisplay } from '../utils/marketResponse.helper.js';
import {
    extractTimePart,
    buildTimeString,
    buildInvertedDayConfig,
    getMarketTimePartsFromMarket,
} from '../utils/marketTime.helper.js';
import { evaluateBettingStatus, getTodayDateIST, fetchTodayResultsMap, BETTING_CUTOFF_MINUTES_BEFORE_RESULT, minutesToTimeStr, bettingClosesAtMinutes } from '../utils/marketBetting.helper.js';

const resolveDisplayGroup = resolveMarketDisplayGroup;

const toTitleCase = (name) =>
    name.replace(/\b\w/g, (c) => c.toUpperCase());

const getMarketTimeParts = (market) => getMarketTimePartsFromMarket(market);

const buildMarketResponseData = (market, now, moment, { admin = false, todayResult = null } = {}) => {
    const currentTimeStr = now.format('HH:mm:ss');
    const currentDay = now.format('dddd').toLowerCase();
    const { openTimeStr, closeTimeStr } = getMarketTimePartsFromMarket(market);

    if (!openTimeStr || !closeTimeStr) return null;

    const dayConfig = buildInvertedDayConfig(market);
    const betting = evaluateBettingStatus(market, todayResult, { currentTimeStr, currentDay });
    const openBettingClosesMinutes = bettingClosesAtMinutes(market.openTime);
    const closeBettingClosesMinutes = bettingClosesAtMinutes(market.closeTime);

    const base = {
        _id: market._id,
        is_open_now: betting.isOpenNow,
        is_closed: !!market.isClosed,
        open_betting_open: betting.openSessionOpen,
        close_betting_open: betting.closeSessionOpen,
        jodi_betting_open: betting.jodiOpen,
        open_result_declared: betting.openResultDeclared,
        close_result_declared: betting.closeResultDeclared,
        jodi_result_declared: betting.jodiResultDeclared,
        open_betting_before_cutoff: betting.openBettingBeforeCutoff,
        close_betting_before_cutoff: betting.closeBettingBeforeCutoff,
        betting_cutoff_minutes: BETTING_CUTOFF_MINUTES_BEFORE_RESULT,
        /** When OPEN result is declared (admin: market.openTime) */
        open_result_declare_time_ist: openTimeStr,
        /** When CLOSE result is declared (admin: market.closeTime) */
        close_result_declare_time_ist: closeTimeStr,
        /** OPEN / Jodi bets stop at this time */
        open_betting_closes_at_ist: minutesToTimeStr(openBettingClosesMinutes),
        /** CLOSE bets stop at this time */
        close_betting_closes_at_ist: minutesToTimeStr(closeBettingClosesMinutes),
        market_name: market.name,
        name_hindi: market.nameHindi || '',
        is_starline: market.isStarline ? 1 : 0,
        display_group: resolveDisplayGroup(market),
        open_time: market.openTime,
        close_time: market.closeTime,
        current_time_ist: currentTimeStr,
        open_time_ist: openTimeStr,
        close_time_ist: closeTimeStr,
        ...dayConfig,
        type: 'normal',
        games_allowed: market.gamesAllowed || [],
        created_at: moment(market.createdAt || new Date()).toISOString(),
        updated_at: moment(market.updatedAt || new Date()).toISOString(),
    };

    if (admin) {
        return {
            ...base,
            open_result: market.openResult || null,
            close_result: market.closeResult || null,
            jodi_result: market.jodiResult || null,
            status: market.status,
        };
    }

    return appendResultFields(
        resolveMarketResultForDisplay(market, todayResult, betting.isOpenNow),
        {
            ...base,
            result: todayResult?._id ?? market.result,
        },
    );
};

class MarketController {

    // // Sync Markets from External API
    // static async syncMarkets(req, res) {
    //     try {
    //         const result = await import('../services/market.service.js').then(m => m.default.syncMarkets());
            
    //         if (result.success) {
    //             return res.status(200).json({
    //                 success: true,
    //                 message: `Markets synced successfully. Updated/Created: ${result.count}`
    //             });
    //         } else {
    //             return res.status(400).json({
    //                 success: false,
    //                 message: result.message || 'Failed to sync markets'
    //             });
    //         }

    //     } catch (error) {
    //         console.error('Error in syncMarkets:', error);
    //         return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
    //     }
    // }

// Get All Markets (User/Admin)
// Get All Markets (User/Admin)
static async getAllMarkets(req, res) {
    try {
        // Get moment for date handling
        const moment = (await import('moment')).default;
        
        // Get current time in IST (UTC+5:30)
        const now = moment().utcOffset("+05:30");
        const nowTime = now.valueOf(); // Timestamp in milliseconds
        const currentTimeStr = now.format('HH:mm:ss');

        // Find markets that are active
        const marketsAll = await MarketFromModel.find({
            status: true
        }).populate('result')
        .sort({ sourceId: -1 })
        .lean();

        const group = (req.query.group || '').toLowerCase();

        let markets = marketsAll.filter((m) => !!m.name);

        if (group === 'home') {
            markets = markets.filter(
                (m) => resolveDisplayGroup(m) === 'home' && !isHomeExcludedMarket(m.name)
            );
        } else if (group === 'disawar') {
            markets = markets.filter(
                (m) => resolveDisplayGroup(m) === 'disawar' && !isHiddenAppMarket(m.name)
            );
        } else if (group === 'starline') {
            markets = markets.filter((m) => resolveDisplayGroup(m) === 'starline');
        }

        const todayDate = getTodayDateIST();
        const resultsMap = await fetchTodayResultsMap(markets.map((m) => m._id), todayDate);

        console.log(`Found ${markets.length} markets`);
        console.log(`Current IST time: ${now.format('YYYY-MM-DD HH:mm:ss')}`);

        // empty list of open market
        let openMarkets = [];
        // empty list of closed markets
        let closedMarkets = [];

        markets.forEach((market) => {
            const todayResult = resultsMap.get(String(market._id)) || null;
            const marketData = buildMarketResponseData(market, now, moment, { todayResult });
            if (!marketData) {
                console.warn(`[getAllMarkets] Missing time for ${market.name}`);
                return;
            }

            if (marketData.is_open_now) {
                openMarkets.push(marketData);
            } else {
                closedMarkets.push(marketData);
            }
        });

        // Sort open markets by open time (earliest first)
        openMarkets.sort((a, b) => {
            const aTime = a.open_time_ist;
            const bTime = b.open_time_ist;
            return aTime.localeCompare(bTime);
        });

        // Sort closed markets by name
        closedMarkets.sort((a, b) => (a.market_name || '').localeCompare(b.market_name || ''));

        let dataActual = [...openMarkets, ...closedMarkets];

        console.log(`Open markets: ${openMarkets.length}, Closed markets: ${closedMarkets.length}`);

        let banner = [];

        const b = await bannersModel.find({disable: false});

        b.forEach(item=>{
            banner.push(item.image);
        });

        return res.status(200).json({
            success: true,
            total: dataActual.length,
            live_markets: openMarkets.length,
            closed_markets: closedMarkets.length,
            group: group || 'all',
            message: 'Markets fetched successfully (live markets first)',
            data: dataActual,
            banner: banner
        });
    } catch (error) {
        console.error('Error in getAllMarkets:', error);
        return res.status(500).json({ success: false, message: error.message });
    }
}
    // Get All Markets Admin (Include true and false status)
    static async getAllMarketsAdmin(req, res) {
        try {
            // Get moment for date handling
            const moment = (await import('moment')).default;
            
            // Get current time in IST (UTC+5:30)
            const now = moment().utcOffset("+05:30");
            const nowTime = now.valueOf(); // Timestamp in milliseconds
            const currentTimeStr = now.format('HH:mm:ss');

            // Find all markets regardless of active status
            const marketsAll = await MarketFromModel.find({})
            .sort({ sourceId: -1 })
            .lean();

            const markets = marketsAll.filter((m) => !!m.name);

            let openMarkets = [];
            // empty list of closed markets
            let closedMarkets = [];

            markets.forEach((market) => {
                const marketData = buildMarketResponseData(market, now, moment, { admin: true });
                if (!marketData) {
                    console.warn(`[getAllMarketsAdmin] Missing time for ${market.name}`);
                    return;
                }

                if (marketData.is_open_now) {
                    openMarkets.push(marketData);
                } else {
                    closedMarkets.push(marketData);
                }
            });

            // Sort open markets by open time (earliest first)
            openMarkets.sort((a, b) => {
                const aTime = a.open_time_ist;
                const bTime = b.open_time_ist;
                return aTime.localeCompare(bTime);
            });

            // Sort closed markets by name
            closedMarkets.sort((a, b) => (a.market_name || '').localeCompare(b.market_name || ''));

            let dataActual = [...openMarkets, ...closedMarkets];

            return res.status(200).json({
                success: true,
                total: dataActual.length,
                live_markets: openMarkets.length,
                closed_markets: closedMarkets.length,
                message: 'All Markets fetched successfully for admin (live markets first)',
                data: dataActual,
            });
        } catch (error) {
            console.error('Error in getAllMarketsAdmin:', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get Open Markets (User)
    static async getOpenMarkets(req, res) {
        try {
            const markets = await MarketFromModel.find({ status: true, isClosed: false }).lean().sort({ name: 1 });
            
            // Get Current Day and Time (IST)
            const moment = (await import('moment')).default;
            const now = moment().utcOffset("+05:30");
            const currentDay = now.format('dddd').toLowerCase(); // monday, tuesday...
            const currentTime = now;

            const openMarkets = markets.filter(market => {
                // Check Day Configuration
                if (market.dayConfiguration && market.dayConfiguration[currentDay] === 0) {
                    return false;
                }

                // Check Time
                const closeTimeParts = market.closeTime.split(':');
                const closeTime = moment().utcOffset("+05:30").set({
                    hour: parseInt(closeTimeParts[0]),
                    minute: parseInt(closeTimeParts[1]),
                    second: 0,
                    millisecond: 0
                });

                // If market closes post-midnight (e.g., 02:00 AM), handle date wrap
                // But typically matka markets close same day or next day early morning. 
                // Logic: If closeTime is significantly earlier than openTime, it might be next day.
                // Simplified logic: If market close time < now, it's closed.
                
                // Adjust for markets closing after midnight relative to "now" being late
                // If closeTime is AM and now is PM, closeTime is tomorrow (or market opened yesterday)
                // Assuming standard same-day markets for now or next-day early morning
                if (parseInt(closeTimeParts[0]) < 9 && now.hours() > 9) {
                     closeTime.add(1, 'days');
                }

                return now.isBefore(closeTime);
            });

            return res.status(200).json({
                success: true,
                message: 'Open markets retrieved successfully',
                data: openMarkets
            });
        } catch (error) {
             return res.status(500).json({ success: false, message: error.message });
        }
    }

  /** Normalize admin time input to YYYY-MM-DD HH:mm:ss (IST time part preserved). */
    static normalizeAdminMarketTime(value) {
        const part = extractTimePart(value);
        if (!part) return null;
        return buildTimeString(part);
    }

    // Update Market (Admin) — open/close times are controlled here only
    static async updateMarket(req, res) {
        try {
            const { id } = req.params;
            const { error, value } = validateMarketUpdate(req.body);
            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error.details[0]?.message || 'Invalid market update',
                });
            }

            const updateData = { ...value };

            if (updateData.displayGroup !== undefined) {
                // The Starline flag outranks the saved group, so keep them in step.
                updateData.isStarline = updateData.displayGroup === 'starline';
                const current = await MarketFromModel.findById(id).lean();
                if (current && resolveMarketDisplayGroup(current) !== updateData.displayGroup) {
                    // Pending bets were placed under the old group's games and rates.
                    const pendingBets = await BetModel.countDocuments({ marketId: id, status: 'PENDING' });
                    if (pendingBets > 0) {
                        return res.status(400).json({
                            success: false,
                            message: `This market has ${pendingBets} pending bet(s). Declare its result (or refund the bets) before changing its group.`,
                        });
                    }
                }
            }

            if (updateData.openTime !== undefined) {
                const normalized = MarketController.normalizeAdminMarketTime(updateData.openTime);
                if (!normalized) {
                    return res.status(400).json({ success: false, message: 'Invalid open time format' });
                }
                updateData.openTime = normalized;
            }

            if (updateData.closeTime !== undefined) {
                const normalized = MarketController.normalizeAdminMarketTime(updateData.closeTime);
                if (!normalized) {
                    return res.status(400).json({ success: false, message: 'Invalid close time format' });
                }
                updateData.closeTime = normalized;
            }

            const market = await MarketFromModel.findByIdAndUpdate(id, updateData, { new: true });

            if (!market) {
                return res.status(404).json({ success: false, message: 'Market not found' });
            }

            return res.status(200).json({
                success: true,
                message: 'Market updated successfully',
                data: market,
            });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
    
    // Create Market manually (Admin)
    static async createMarket(req, res) {
        try {
            const { error } = validateMarket(req.body);
            if (error) {
                const errors = error.details.map((err) => err.message);
                return res.status(400).json({ success: false, message: 'Validation Errors', errors });
            }

            const market = await MarketFromModel.create(req.body);
            return res.status(201).json({
                success: true,
                message: 'Market created successfully',
                data: market
            });
        } catch (error) {
             return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Delete Market (Admin)
    static async deleteMarket(req, res) {
        try {
            // Deleting would strand users' money in bets that can never settle.
            const pendingBets = await BetModel.countDocuments({ marketId: req.params.id, status: 'PENDING' });
            if (pendingBets > 0) {
                return res.status(400).json({
                    success: false,
                    message: `This market has ${pendingBets} pending bet(s). Declare its result (or refund the bets) before deleting it.`,
                });
            }
            const market = await MarketFromModel.findByIdAndDelete(req.params.id);
            if (!market) {
                return res.status(404).json({ success: false, message: 'Market not found' });
            }
            return res.status(200).json({ success: true, message: 'Market deleted successfully' });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Deprecated — market times are set by admin via Edit Market
    static async syncMarketTimes(req, res) {
        return res.status(400).json({
            success: false,
            message: 'Market open/close times are controlled from Admin → Markets → Edit. External time sync is disabled.',
        });
    }

    // Sync display groups + create missing markets (does not change admin-set times)
    static async syncMarketGroups(req, res) {
        try {
            const moment = (await import('moment')).default;
            const today = moment().utcOffset('+05:30').format('YYYY-MM-DD');
            let created = 0;
            let updated = 0;

            const MarketService = (await import('../services/market.service.js')).default;
            const provision = await MarketService.provisionMarketsFromTrustopeMapping();
            created += provision.created || 0;
            updated += provision.updated || 0;

            const legacyFix = await MarketFromModel.updateMany(
                { marketType: { $nin: ['KalyanBoss', 'Others'] } },
                { $set: { marketType: 'KalyanBoss' } }
            );
            if (legacyFix.modifiedCount > 0) {
                console.log(`[syncMarketGroups] Migrated ${legacyFix.modifiedCount} legacy marketType values`);
            }

            const allNames = [
                ...MARKET1_NAMES.map((n) => ({ name: n, group: 'home' })),
                ...MARKET2_NAMES.map((n) => ({ name: n, group: 'disawar' })),
            ];

            for (const { name, group } of allNames) {
                const titleName = toTitleCase(name);
                let market = await MarketFromModel.findOne({
                    name: { $regex: new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
                });

                if (!market) {
                    market = await MarketFromModel.create({
                        name: titleName,
                        displayGroup: group,
                        openTime: buildTimeString('10:00:00'),
                        closeTime: buildTimeString('12:00:00'),
                        dayConfiguration: {
                            monday: 1,
                            tuesday: 1,
                            wednesday: 1,
                            thursday: 1,
                            friday: 1,
                            saturday: 1,
                            sunday: 1,
                        },
                        status: true,
                        marketType: 'KalyanBoss',
                    });
                    created++;
                } else {
                    const needsGroupUpdate = market.displayGroup !== group;
                    const needsTypeUpdate = market.marketType !== 'KalyanBoss' && market.marketType !== 'Others';

                    const updateFields = {};
                    if (needsGroupUpdate) updateFields.displayGroup = group;
                    if (needsTypeUpdate) updateFields.marketType = 'KalyanBoss';

                    if (Object.keys(updateFields).length > 0) {
                        await MarketFromModel.updateOne({ _id: market._id }, { $set: updateFields });
                        updated++;
                    }
                }
            }

            return res.status(200).json({
                success: true,
                message: `Market groups synced. Created: ${created}, Updated: ${updated}. Set open/close times from Edit Market.`,
                data: { created, updated, date: today },
            });
        } catch (error) {
            console.error('Error in syncMarketGroups:', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get Market Winners Count (Admin)
    static async getMarketWinnersCount(req, res) {
        try {
            const { date } = req.query; // Expecting YYYY-MM-DD
            let filterDate = date;
            if (!filterDate) {
                const moment = (await import('moment')).default;
                filterDate = moment().utcOffset("+05:30").format('YYYY-MM-DD');
            }

            // Aggregate markets with their winning bets for the specific date
            const marketsData = await MarketFromModel.aggregate([
                {
                    $lookup: {
                        from: 'bets', 
                        let: { market_id: '$_id' },
                        pipeline: [
                            {
                                $match: {
                                    $expr: {
                                        $and: [
                                            { $eq: ['$marketId', '$$market_id'] },
                                            { $eq: ['$date', filterDate] },
                                            { $eq: ['$status', 'WIN'] }
                                        ]
                                    }
                                }
                            }
                        ],
                        as: 'winningBets'
                    }
                },
                {
                    $project: {
                        _id: 1,
                        name: 1,
                        winnersCount: { $size: '$winningBets' },
                        totalWinAmount: { $sum: '$winningBets.winAmount' },
                        totalBetAmount: { $sum: '$winningBets.amount' }
                    }
                },
                {
                    $sort: { winnersCount: -1, name: 1 }
                }
            ]);

            return res.status(200).json({
                success: true,
                message: 'Market winners count fetched successfully',
                date: filterDate,
                data: marketsData
            });

        } catch (error) {
            console.error('Error in getMarketWinnersCount:', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default MarketController;
