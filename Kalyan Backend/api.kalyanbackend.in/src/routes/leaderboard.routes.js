import LeaderboardController from '../controllers/leaderboard.controller.js';

export default (app) => {
    const apiVersion = process.env.API_VERSION || '/api/v1';

    // Get top 10 leaderboard
    app.get(`${apiVersion}/leaderboard/get-leaderboard`, LeaderboardController.getLeaderboard);

    // Get specific user rank
    app.get(`${apiVersion}/leaderboard/rank/:userId`, LeaderboardController.getUserRank);

    // // Admin Route to get all leaderboard even isACTive faalse with pagination
    // app.get(`${apiVersion}/admin/leaderboard/all`, authJwt.isAdmin, LeaderboardController.getALLLeaderboardForAdmin);
};
