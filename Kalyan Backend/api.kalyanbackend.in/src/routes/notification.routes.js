import express from 'express';
import NotificationController from '../controllers/notification.controller.js';
import authJwt from '../middlewares/auth.middleware.js';

export default function (app) {
    const apiVersion = process.env.API_VERSION || '/api/v1';

    // Admin Routes
    app.post(
        `${apiVersion}/admin/notifications/send`, 
        authJwt.isAdmin, 
        NotificationController.sendGlobalNotification
    );

    // User Routes
    app.get(
        `${apiVersion}/notifications/:userId`, 
        authJwt.selfOrAdmin, 
        NotificationController.getUserNotifications
    );

    app.put(
        `${apiVersion}/notifications/mark-seen/:userId`, 
        authJwt.selfOrAdmin, 
        NotificationController.markAllAsSeen
    );
}
