
import User from '../models/users.model.js';
import WalletTransaction from '../models/walletTransaction.model.js';
import mongoose from 'mongoose';

class LeaderboardController {

    // Get Top 10 Users by Points (Winnings)
    static async getLeaderboard(req, res) {
        try {
            const { period } = req.query; // 'today', 'week', 'month'
            const limit = 10;
            let startDate;

            const now = new Date();
            if (period === 'today') {
                startDate = new Date(now.setHours(0, 0, 0, 0));
            } else if (period === 'week') {
                const firstDay = now.getDate() - now.getDay(); // First day is the day of the month - the day of the week
                startDate = new Date(now.setDate(firstDay));
                startDate.setHours(0, 0, 0, 0);
            } else if (period === 'month') {
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            } else {
                // Default to all time? Or maybe define a default like 'month'
                startDate = new Date(0); 
            }

            const matchStage = {
                type: 'WINNING',
                status: 'SUCCESS'
            };
            
            if (period && period !== 'all') {
                matchStage.createdAt = { $gte: startDate };
            }

            const leaderboard = await WalletTransaction.aggregate([
                { $match: matchStage },
                {
                    $group: {
                        _id: "$userId",
                        totalPoints: { $sum: "$amount" }
                    }
                },
                { $sort: { totalPoints: -1 } },
                { $limit: limit },
                {
                    $lookup: {
                        from: "users",
                        localField: "_id",
                        foreignField: "_id",
                        as: "userInfo"
                    }
                },
                { $unwind: "$userInfo" },
                {
                    $project: {
                        _id: 1,
                        name: "$userInfo.name",
                        image: "$userInfo.image",
                        points: "$totalPoints"
                    }
                }
            ]);

            // Add rank to the response
            const rankedLeaderboard = leaderboard.map((item, index) => ({
                rank: index + 1,
                _id: item._id,
                name: item.name || 'Unknown User',
                points: item.points,
                image: item.image
            }));

            return res.status(200).json({
                success: true,
                message: 'Leaderboard retrieved successfully',
                data: rankedLeaderboard
            });

        } catch (error) {
            console.error('Error in getLeaderboard:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Get Current User Rank
    static async getUserRank(req, res) {
        try {
            const { userId } = req.params;
            const { period } = req.query; 

            // Calculate user's points first
            let startDate;
            const now = new Date();
             if (period === 'today') {
                startDate = new Date(now.setHours(0, 0, 0, 0));
            } else if (period === 'week') {
                const firstDay = now.getDate() - now.getDay();
                startDate = new Date(now.setDate(firstDay));
                startDate.setHours(0, 0, 0, 0);
            } else if (period === 'month') {
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            } else {
                startDate = new Date(0);
            }

            const matchStage = {
                type: 'WINNING',
                status: 'SUCCESS',
                ...(period && period !== 'all' ? { createdAt: { $gte: startDate } } : {})
            };

            // Get User's Total Points
            const userPointsData = await WalletTransaction.aggregate([
                { $match: { ...matchStage, userId: new mongoose.Types.ObjectId(userId) } }, // Ensure ObjectId
                { $group: { _id: "$userId", totalPoints: { $sum: "$amount" } } }
            ]);

            const userPoints = userPointsData.length > 0 ? userPointsData[0].totalPoints : 0;
            
            // Count users with more points
            const rankData = await WalletTransaction.aggregate([
                { $match: matchStage },
                { $group: { _id: "$userId", totalPoints: { $sum: "$amount" } } },
                { $match: { totalPoints: { $gt: userPoints } } },
                { $count: "rank" }
            ]);

            const rank = rankData.length > 0 ? rankData[0].rank + 1 : 1;
            
            const user = await User.findById(userId).select('name image');

            return res.status(200).json({
                success: true,
                message: 'User rank retrieved successfully',
                data: {
                    rank,
                    _id: userId,
                    name: user ? user.name : 'Unknown',
                    points: userPoints,
                    image: user ? user.image : null
                }
            });

        } catch (error) {
            console.error('Error in getUserRank:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }
}

export default LeaderboardController;
