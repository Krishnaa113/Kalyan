
import ChatModel from '../models/chat.model.js';

class ChatController {

    // Get User Chat History
    static async getChatHistory(req, res) {
        try {
            const userId = req.params.userId || req.userId; // User gets own, Admin gets by params
            const { page = 1, limit = 50 } = req.query;
            const skip = (page - 1) * limit;

            const chats = await ChatModel.find({ userId })
                .sort({ createdAt: 1 }) // Oldest first for chat view? Or Newest and reverse on client? Usually newest for fetch, client reverses.
                .skip(skip)
                .limit(limit);

            // Mark User messages as seen if Admin calls this? 
            // Simplified: Just return chats
            
            return res.status(200).json({
                success: true,
                message: 'Chat history retrieved',
                data: chats
            });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Send Message
    static async sendMessage(req, res) {
        try {
            const { message, userId: targetUserId } = req.body;
            const senderId = req.userId;
            
            // Determine Sender Type based on Auth (User or Admin)
            // Assuming req.user.role exists (populated by middleware)
            const isUser = !req.user.role || req.user.role === 'USER';
            const senderType = isUser ? 'USER' : 'ADMIN';
            
            // If User sends, userId is self. If Admin sends, targetUserId must be provided.
            const userId = isUser ? senderId : targetUserId;

            if (!userId || !message) {
                return res.status(400).json({ success: false, message: 'Message and Recipient are required' });
            }

            const chat = await ChatModel.create({
                userId,
                sender: senderType,
                message,
                adminId: isUser ? null : senderId // Store admin ID if sender is admin
            });

            // Socket.io Emit
            const io = req.app.get('io');
            if (io) {
                // Emit to specific room (User ID)
                // Client should join room `userId`
                io.to(userId.toString()).emit('receiveMessage', chat);
                
                // Also notify Admin panel (Admin room)
                io.to('ADMIN_ROOM').emit('adminReceiveMessage', chat);
            }

            return res.status(200).json({
                success: true,
                message: 'Message sent',
                data: chat
            });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
    
    // Get Recent Chats (For Admin - List of users who messaged)
    static async getRecentChats(req, res) {
        try {
             const chats = await ChatModel.aggregate([
                 { $sort: { createdAt: -1 } },
                 { $group: {
                     _id: "$userId",
                     lastMessage: { $first: "$message" },
                     lastActive: { $first: "$createdAt" },
                     sender: { $first: "$sender" }
                 }},
                 { $lookup: {
                     from: "users",
                     localField: "_id",
                     foreignField: "_id",
                     as: "user"
                 }},
                 { $unwind: "$user" },
                 { $project: {
                     _id: 1,
                     "user.name": 1,
                     "user.mobile": 1,
                     lastMessage: 1,
                     lastActive: 1
                 }}
             ]);
             
             return res.status(200).json({ success: true, data: chats });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default ChatController;
