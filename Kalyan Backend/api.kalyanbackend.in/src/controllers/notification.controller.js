import Notification from '../models/notification.model.js';
import User from '../models/users.model.js';
import FcmToken from '../models/fcmToken.model.js';
import notificationService from '../../config/notification.js';
import { validateSendNotification } from '../validators/notification.validator.js';

class NotificationController {
    // Admin: Send Notification to All Users
    static async sendGlobalNotification(req, res) {
        try {
            const { error } = validateSendNotification(req.body);
            if (error) {
                const errors = error.details.map((err) => err.message);
                return res.status(400).json({ success: false, message: 'Validation Errors', errors });
            }

            const { title, message, userId } = req.body;

            // 1. Get target users (specific user or all non-disabled users)
            const userQuery = userId && userId !== 'ALL' ? { _id: userId } : { disable: false };
            const users = await User.find(userQuery).select('_id');
            if (users.length === 0) {
                return res.status(404).json({ success: false, message: 'No active users found to send notification' });
            }

            // 2. Prepare database notification objects
            const notificationDocs = users.map(user => ({
                userId: user._id,
                title,
                message,
                isSeen: false
            }));

            // 3. Bulk insert to DB
            await Notification.insertMany(notificationDocs);

            // 4. Get FCM Tokens and send push notifications
            const tokenQuery = userId && userId !== 'ALL'
                ? { isActive: true, userId }
                : { isActive: true };
            const tokens = await FcmToken.find(tokenQuery).select('fcmToken');
            const tokenList = tokens.map(t => t.fcmToken).filter(Boolean); // Ensure valid string tokens

            if (tokenList.length > 0) {
                const pushMessage = {
                    tokens: tokenList,
                    notification: {
                        title: title,
                        body: message
                    },
                    data: {
                        type: "global_notification"
                    }
                };

                // sendPushNotification handles multicast internally if 'tokens' array is provided
                try {
                    await notificationService.sendPushNotification(pushMessage);
                } catch (pushErr) {
                    console.error("FCM Push Error during broadcast:", pushErr);
                    // Do not fail the API just because push failed to some/all; we still saved in DB
                }
            }

            return res.status(200).json({
                success: true,
                message: `Notification sent successfully to ${users.length} users and push notified ${tokenList.length} devices.`
            });

        } catch (error) {
            console.error('Error in sendGlobalNotification:', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // User: Get paginated notifications
    static async getUserNotifications(req, res) {
        try {
            const userId = req.params.userId;
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const skip = (page - 1) * limit;

            const total = await Notification.countDocuments({ userId });
            const notifications = await Notification.find({ userId })
                .sort({ createdAt: -1 }) // Newest first
                .skip(skip)
                .limit(limit);

            const unseenCount = await Notification.countDocuments({ userId, isSeen: false });

            return res.status(200).json({
                success: true,
                message: 'Notifications fetched successfully',
                data: notifications,
                pagination: {
                    total,
                    page,
                    limit,
                    totalPages: Math.ceil(total / limit)
                },
                unseenCount
            });

        } catch (error) {
            console.error('Error in getUserNotifications:', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // User: Mark all notifications as seen
    static async markAllAsSeen(req, res) {
        try {
            const userId = req.params.userId;
            await Notification.updateMany(
                { userId, isSeen: false },
                { isSeen: true }
            );

            return res.status(200).json({
                success: true,
                message: 'All notifications marked as seen'
            });

        } catch (error) {
            console.error('Error in markAllAsSeen:', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default NotificationController;
