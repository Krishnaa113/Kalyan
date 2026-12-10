import UserModel from '../models/users.model.js';
import MarketModel from '../models/market.model.js';
import BetModel from '../models/bet.model.js';
import WalletModel from '../models/wallet.model.js';
import DepositRequestModel from '../models/depositRequest.model.js';
import WithdrawalRequestModel from '../models/withdrawalRequest.model.js';
import WalletTransactionModel from '../models/walletTransaction.model.js';
import moment from 'moment';

class DashboardController {

    //get Dashboard api
    static async getDashboardStats(req, res) {
        try {
            // Get today's date string in YYYY-MM-DD format based on IST
            const todayStr = moment().utcOffset("+05:30").format('YYYY-MM-DD');

            // Extract filters from query
            const { startDate, endDate } = req.query;
            
            // Build filter objects
            let dateFilter = {};
            let betDateFilter = {};

            if (startDate && endDate) {
                const start = moment(startDate).startOf('day').toDate();
                const end = moment(endDate).endOf('day').toDate();
                dateFilter = { createdAt: { $gte: start, $lte: end } };
                
                // For BetModel, we uses "YYYY-MM-DD" string
                betDateFilter = { date: { $gte: startDate, $lte: endDate } };
            }

            // 1. Total User and Total Market
            const totalUsers = await UserModel.countDocuments(dateFilter);
            const totalMarkets = await MarketModel.countDocuments(dateFilter);

            // 2. Wallet Hold (sum of totalBalance)
            const walletAggregation = await WalletModel.aggregate([
                { $match: dateFilter },
                { $group: { _id: null, totalHoldAmount: { $sum: "$totalBalance" } } }
            ]);
            const totalWalletHold = walletAggregation.length > 0 ? walletAggregation[0].totalHoldAmount : 0;

            // 3. Total Distributed Amount (sum of winAmount where status is WIN)
            const distributedAggregation = await BetModel.aggregate([
                { $match: { status: 'WIN', ...betDateFilter } },
                { $group: { _id: null, totalDistributedAmount: { $sum: "$winAmount" } } }
            ]);
            const totalDistributedAmount = distributedAggregation.length > 0 ? distributedAggregation[0].totalDistributedAmount : 0;

            // 4. Overall and Today's Bet Amount
            const overallBetAggregation = await BetModel.aggregate([
                { $match: betDateFilter },
                {
                    $group: {
                        _id: null,
                        totalBetAmount: { $sum: "$amount" },
                        todayBetAmount: {
                            $sum: {
                                $cond: [{ $eq: ["$date", todayStr] }, "$amount", 0]
                            }
                        }
                    }
                }
            ]);
            
            const overallStats = overallBetAggregation.length > 0 ? overallBetAggregation[0] : { totalBetAmount: 0, todayBetAmount: 0 };
            const totalBetAmount = overallStats.totalBetAmount;
            const todayBetAmount = overallStats.todayBetAmount;

            // 5. Profit
            const totalProfit = totalBetAmount - totalDistributedAmount;

            // 6. Bet Amount per Market (Overall & Today)
            const marketBetAggregation = await BetModel.aggregate([
                { $match: betDateFilter },
                {
                    $group: {
                        _id: "$marketId",
                        totalMarketBetAmount: { $sum: "$amount" },
                        todayMarketBetAmount: {
                            $sum: {
                                $cond: [{ $eq: ["$date", todayStr] }, "$amount", 0]
                            }
                        }
                    }
                },
                {
                    $lookup: {
                        from: "markets",
                        localField: "_id",
                        foreignField: "_id",
                        as: "marketObj"
                    }
                },
                {
                    $unwind: "$marketObj"
                },
                {
                    $project: {
                        marketId: "$_id",
                        marketName: "$marketObj.name",
                        totalMarketBetAmount: 1,
                        todayMarketBetAmount: 1,
                        _id: 0
                    }
                },
                {
                    $sort: { "marketName": 1 }
                }
            ]);

            // Get year from query parameter, default to current year
            const currentMoment = moment().utcOffset("+05:30");
            const currentYearStr = currentMoment.format('YYYY');
            const yearStr = req.query.year ? String(req.query.year) : currentYearStr;
            const yearNum = parseInt(yearStr, 10);
            
            // Determine how many months to show
            let monthsToShow = 12;
            if (yearStr === currentYearStr) {
                // If it's the current year, only show up to the current month (month is 0-indexed, so we add 1 for length)
                monthsToShow = currentMoment.month() + 1;
            } else if (yearStr > currentYearStr) {
                 // Future year, no data yet
                 monthsToShow = 0;
            }

            // Generate start and end dates for the year
            const yearStart = new Date(`${yearStr}-01-01T00:00:00.000Z`);
            const yearEnd = new Date(`${yearStr}-12-31T23:59:59.999Z`);

            // Initialize data arrays with 0 for the required number of months
            const userGrowthGraph = Array.from({ length: monthsToShow }, (_, i) => ({
                month: moment().month(i).format("MMM"), 
                count: 0 
            }));

            const betAmountGraph = Array.from({ length: monthsToShow }, (_, i) => ({
                month: moment().month(i).format("MMM"), 
                amount: 0 
            }));

            const revenueGraph = Array.from({ length: monthsToShow }, (_, i) => ({
                month: moment().month(i).format("MMM"), 
                amount: 0 
            }));

            // 7. User Growth Graph (Count of users created per month for the given year)
            const userGrowthAggregation = await UserModel.aggregate([
                {
                    $match: {
                        createdAt: { $gte: yearStart, $lte: yearEnd }
                    }
                },
                {
                    $group: {
                        _id: { $month: "$createdAt" },
                        count: { $sum: 1 }
                    }
                }
            ]);

            // Populate user growth graph data
            userGrowthAggregation.forEach(item => {
                const monthIndex = item._id - 1; // 1-12 to 0-11
                if (monthIndex >= 0 && monthIndex < monthsToShow) {
                    userGrowthGraph[monthIndex].count = item.count;
                }
            });

            // 8. Bet Amount & Distributed Amount Graphs for the given year
            // Note: BetModel stores date as "YYYY-MM-DD" string
            const betGrowthAggregation = await BetModel.aggregate([
                {
                    $match: {
                        date: { 
                            $regex: `^${yearStr}-` // Matches dates starting with "YYYY-"
                        }
                    }
                },
                {
                    $group: {
                        // Extract month from string "YYYY-MM-DD" (substring of 2 digits starting at index 5)
                        _id: { $substr: ["$date", 5, 2] },
                        totalAmount: { $sum: "$amount" },
                        totalDistributed: { 
                            $sum: {
                                $cond: [{ $eq: ["$status", "WIN"] }, "$winAmount", 0]
                            }
                        }
                    }
                }
            ]);

            // Populate bet amount and revenue graph data
            betGrowthAggregation.forEach(item => {
                 const monthIndex = parseInt(item._id, 10) - 1;
                 if (monthIndex >= 0 && monthIndex < monthsToShow) {
                    betAmountGraph[monthIndex].amount = item.totalAmount;
                    // Revenue = Total Bet Amount - Total Distributed Amount for the month
                    revenueGraph[monthIndex].amount = item.totalAmount - item.totalDistributed;
                 }
            });


            const todayStart = moment().utcOffset("+05:30").startOf('day').toDate();
            const todayEnd = moment().utcOffset("+05:30").endOf('day').toDate();

            const [
                todayWinAgg,
                todayDepositAgg,
                todayAdminDepositAgg,
                totalDepositAgg,
                todayWithdrawAgg,
                totalWithdrawAgg,
                todayNewUsers,
                pendingAutoDepositsCount,
                pendingManualDepositsCount,
                pendingWithdrawalsCount,
                unapprovedUsersCount,
            ] = await Promise.all([
                BetModel.aggregate([
                    { $match: { status: 'WIN', date: todayStr } },
                    { $group: { _id: null, total: { $sum: '$winAmount' } } },
                ]),
                DepositRequestModel.aggregate([
                    { $match: { status: 'APPROVED', createdAt: { $gte: todayStart, $lte: todayEnd } } },
                    { $group: { _id: null, total: { $sum: '$amount' } } },
                ]),
                WalletTransactionModel.aggregate([
                    { $match: { type: 'ADMIN_CREDIT', status: 'SUCCESS', createdAt: { $gte: todayStart, $lte: todayEnd } } },
                    { $group: { _id: null, total: { $sum: '$amount' } } },
                ]),
                DepositRequestModel.aggregate([
                    { $match: { status: 'APPROVED' } },
                    { $group: { _id: null, total: { $sum: '$amount' } } },
                ]),
                WithdrawalRequestModel.aggregate([
                    { $match: { status: 'APPROVED', createdAt: { $gte: todayStart, $lte: todayEnd } } },
                    { $group: { _id: null, total: { $sum: '$amount' } } },
                ]),
                WithdrawalRequestModel.aggregate([
                    { $match: { status: 'APPROVED' } },
                    { $group: { _id: null, total: { $sum: '$amount' } } },
                ]),
                UserModel.countDocuments({ createdAt: { $gte: todayStart, $lte: todayEnd } }),
                DepositRequestModel.countDocuments({ status: 'PENDING', paymentMethod: { $in: ['TRUSTOPE', 'PAY0'] } }),
                DepositRequestModel.countDocuments({ status: 'PENDING', paymentMethod: { $nin: ['TRUSTOPE', 'PAY0'] } }),
                WithdrawalRequestModel.countDocuments({ status: 'PENDING' }),
                UserModel.countDocuments({ $or: [{ disable: true }, { bettingEnabled: false }] }),
            ]);

            const todayWin = todayWinAgg[0]?.total || 0;
            const todayGatewayDeposit = todayDepositAgg[0]?.total || 0;
            const depositAdmin = todayAdminDepositAgg[0]?.total || 0;
            const todayDeposit = todayGatewayDeposit + depositAdmin;
            const totalDeposit = totalDepositAgg[0]?.total || 0;
            const todayWithdraw = todayWithdrawAgg[0]?.total || 0;
            const totalWithdraw = totalWithdrawAgg[0]?.total || 0;

            return res.status(200).json({
                success: true,
                message: "Dashboard statistics retrieved successfully",
                data: {
                    totalUsers,
                    totalMarkets,
                    totalWalletHold,
                    totalDistributedAmount,
                    totalBetAmount,
                    todayBetAmount,
                    totalProfit,
                    todayWin,
                    todayDeposit,
                    todayGatewayDeposit,
                    depositAdmin,
                    totalDeposit,
                    todayWithdraw,
                    totalWithdraw,
                    todayNewUsers,
                    pendingAutoDepositsCount,
                    pendingManualDepositsCount,
                    pendingWithdrawalsCount,
                    unapprovedUsersCount,
                    marketBets: marketBetAggregation,
                    graphs: {
                        year: yearNum,
                        userGrowth: userGrowthGraph,
                        betAmount: betAmountGraph,
                        revenue: revenueGraph
                    }
                }
            });

        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    static async getSingleAnkBids(req, res) {
        try {
            const todayStr = moment().utcOffset("+05:30").format('YYYY-MM-DD');
            const { date = todayStr, marketId, session = 'open' } = req.query;

            const query = { date };
            if (marketId) query.marketId = marketId;
            if (session) query.session = String(session).toLowerCase();

            const bets = await BetModel.find(query).lean();
            const buckets = Array.from({ length: 10 }, (_, d) => ({
                digit: String(d),
                totalBids: 0,
                totalAmount: 0,
            }));

            bets.forEach((b) => {
                const gn = (b.gameName || '').toLowerCase();
                if (gn === 'single digit' || gn === 'single') {
                    const digitVal = session === 'close' ? (b.closeDigit || b.betNumber) : (b.openDigit || b.betNumber);
                    const idx = parseInt(String(digitVal ?? ''), 10);
                    if (!Number.isNaN(idx) && idx >= 0 && idx <= 9) {
                        buckets[idx].totalBids += 1;
                        buckets[idx].totalAmount += Number(b.amount || 0);
                    }
                }
            });

            return res.status(200).json({ success: true, data: buckets });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default DashboardController;
