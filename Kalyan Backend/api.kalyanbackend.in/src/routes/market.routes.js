
import express from 'express';
import MarketController from '../controllers/market.controller.js';
import authJwt from '../middlewares/auth.middleware.js'; // Assuming you have auth middleware

export default function (app) {
    const apiVersion = process.env.API_VERSION || '/api/v1';

    // Public Route (or User specific)
    app.get(`${apiVersion}/markets`, MarketController.getAllMarkets);
    app.get(`${apiVersion}/markets/open`, MarketController.getOpenMarkets);

    // Admin Routes
    app.get(`${apiVersion}/admin/markets/all`, authJwt.isAdmin, MarketController.getAllMarketsAdmin);
    app.post(`${apiVersion}/admin/markets/sync-groups`, authJwt.isAdmin, MarketController.syncMarketGroups);
    app.post(`${apiVersion}/admin/markets/sync-times`, authJwt.isAdmin, MarketController.syncMarketTimes);
    app.post(`${apiVersion}/admin/markets`, authJwt.isAdmin, MarketController.createMarket);
    app.put(`${apiVersion}/admin/update-market/:id`, authJwt.isAdmin, MarketController.updateMarket);
    app.delete(`${apiVersion}/admin/markets/:id`, authJwt.isAdmin, MarketController.deleteMarket);
    app.get(`${apiVersion}/markets/winners-count`, authJwt.verifyToken, MarketController.getMarketWinnersCount);
}
