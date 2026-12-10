
import express from 'express';
import ChatController from '../controllers/chat.controller.js';
import authJwt from '../middlewares/auth.middleware.js';

export default function (app) {
    const apiVersion = process.env.API_VERSION || '/api/v1';

    // Get Chat History (User)
    app.get(`${apiVersion}/chat/history`, authJwt.verifyToken, ChatController.getChatHistory);
    
    // Send Message (User)
    app.post(`${apiVersion}/chat/send`, authJwt.verifyToken, ChatController.sendMessage);

    // Admin Chat Routes
    app.get(`${apiVersion}/admin/chat/users`, authJwt.isAdmin, ChatController.getRecentChats);
    app.get(`${apiVersion}/admin/chat/history/:userId`, authJwt.isAdmin, ChatController.getChatHistory);
    app.post(`${apiVersion}/admin/chat/send`, authJwt.isAdmin, ChatController.sendMessage);
};
