
import express from 'express';
import ReferralController from '../controllers/user.referral.controller.js';
import authJwt from '../middlewares/auth.middleware.js';

export default function (app) {
    const apiVersion = process.env.API_VERSION || '/api/v1';

    // Get Referral Stats
    app.get(`${apiVersion}/referral/stats`, authJwt.verifyToken, ReferralController.getReferralStats);

    // Exchange Commission
    app.post(`${apiVersion}/referral/exchange`, authJwt.verifyToken, ReferralController.exchangeCommission);  
};
