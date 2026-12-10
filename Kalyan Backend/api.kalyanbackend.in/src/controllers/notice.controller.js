import Notice from '../models/notice.model.js';
import UserQuery from '../models/userQuery.model.js';

class NoticeController {
    static async getNotices(req, res) {
        try {
            const notices = await Notice.find().sort({ createdAt: -1 });
            return res.status(200).json({ success: true, data: notices });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    static async getActiveNotices(req, res) {
        try {
            const notices = await Notice.find({ isActive: true }).sort({ noticeDate: -1, createdAt: -1 });
            return res.status(200).json({ success: true, data: notices });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    static async createNotice(req, res) {
        try {
            const { title, content, noticeDate } = req.body;
            if (!title) {
                return res.status(400).json({ success: false, message: 'Notice title is required' });
            }
            const notice = await Notice.create({
                title,
                content: content || '',
                noticeDate: noticeDate ? new Date(noticeDate) : new Date(),
                isActive: true,
            });
            return res.status(201).json({ success: true, message: 'Notice added successfully', data: notice });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    static async updateNotice(req, res) {
        try {
            const { id } = req.params;
            const { title, content, noticeDate, isActive } = req.body;
            const update = {};
            if (title !== undefined) update.title = title;
            if (content !== undefined) update.content = content;
            if (noticeDate !== undefined) update.noticeDate = new Date(noticeDate);
            if (isActive !== undefined) update.isActive = Boolean(isActive);

            const notice = await Notice.findByIdAndUpdate(id, update, { new: true });
            if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
            return res.status(200).json({ success: true, message: 'Notice updated successfully', data: notice });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    static async toggleNotice(req, res) {
        try {
            const notice = await Notice.findById(req.params.id);
            if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
            notice.isActive = !notice.isActive;
            await notice.save();
            return res.status(200).json({ success: true, message: `Notice ${notice.isActive ? 'activated' : 'inactivated'}`, data: notice });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    static async deleteNotice(req, res) {
        try {
            const notice = await Notice.findByIdAndDelete(req.params.id);
            if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
            return res.status(200).json({ success: true, message: 'Notice deleted' });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    static async getUserQueries(req, res) {
        try {
            const queries = await UserQuery.find().sort({ createdAt: -1 });
            return res.status(200).json({ success: true, data: queries });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    static async createUserQuery(req, res) {
        try {
            const { userName, mobile, email, query } = req.body;
            if (!query) return res.status(400).json({ success: false, message: 'Query is required' });
            const item = await UserQuery.create({
                userId: req.userId || undefined,
                userName: userName || 'User',
                mobile: mobile || '',
                email: email || '',
                query,
            });
            return res.status(201).json({ success: true, data: item });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default NoticeController;
