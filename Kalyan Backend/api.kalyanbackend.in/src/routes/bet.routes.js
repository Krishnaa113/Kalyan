
import express from 'express';
import BetController from '../controllers/bet.controller.js';
import authJwt from '../middlewares/auth.middleware.js';

export default function (app) {
    const apiVersion = process.env.API_VERSION || '/api/v1';

    // User Routes
    app.post(`${apiVersion}/bets/place`, authJwt.verifyToken, BetController.placeBet);
    app.get(`${apiVersion}/bets/history`, authJwt.verifyToken, BetController.getBetHistory);

    // Admin Routes
    app.put(`${apiVersion}/admin/bets/:betId`, authJwt.isAdmin, BetController.updateBet);
    app.get(`${apiVersion}/admin/bets/winners`, authJwt.isAdmin, BetController.getWinnersList);
    app.get(`${apiVersion}/admin/bets/winning-prediction`, authJwt.isAdmin, BetController.getWinningPrediction);
    app.get(`${apiVersion}/admin/reports/sell-report`, authJwt.isAdmin, BetController.getCustomerSellReport);
    app.get(`${apiVersion}/admin/reports/bid-win-summary`, authJwt.isAdmin, BetController.getBidWinSummary);
    app.get(`${apiVersion}/admin/reports/transfer-points`, authJwt.isAdmin, BetController.getTransferPointReport);
    app.post(`${apiVersion}/admin/bets/revert`, authJwt.isAdmin, BetController.revertBets);
    app.post(`${apiVersion}/admin/clear-data`, authJwt.isAdmin, BetController.clearOldData);
    app.get(`${apiVersion}/admin/export-data`, authJwt.isAdmin, BetController.exportHistory);
}

