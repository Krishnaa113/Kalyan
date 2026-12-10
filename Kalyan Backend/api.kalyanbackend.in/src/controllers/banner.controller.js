import BannerModel from '../models/banners.model.js';

class BannerController {

    // ===== ADD BANNER (Admin) =====
    static async addBanner(req, res) {
        try {
            const { name, displayOrder, type } = req.body;


            const banner = await BannerModel.create({
                name: name || '',
                displayOrder: displayOrder ? Number(displayOrder) : 1,
                type: type === 'QR_CODE' ? 'QR_CODE' : 'SLIDER',
            });

            if(req.file){
                banner.image = req.file.key;
            }

            await banner.save();

            return res.status(201).json({
                success: true,
                message: 'Banner added successfully',
                data: banner
            });

        } catch (error) {
            console.error('Error adding banner:', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // ===== GET ALL BANNERS (Admin - including disabled) =====
    static async getAllBannersAdmin(req, res) {
        try {
            const query = {};
            if (req.query.type) {
                query.type = req.query.type === 'QR_CODE' ? 'QR_CODE' : 'SLIDER';
            }
            const banners = await BannerModel.find(query).sort({ displayOrder: 1, createdAt: -1 });

            return res.status(200).json({
                success: true,
                data: banners
            });

        } catch (error) {
            console.error('Error fetching banners (admin):', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // ===== GET ENABLED BANNERS (User - only active) =====
    static async getEnabledBanners(req, res) {
        try {
            const { type } = req.query;
            const filter = { disable: false };
            if (type) {
                filter.type = String(type).toUpperCase();
            } else {
                filter.type = { $ne: 'QR_CODE' };
            }

            const banners = await BannerModel.find(filter).sort({ displayOrder: 1, createdAt: -1 });

            return res.status(200).json({
                success: true,
                data: banners
            });

        } catch (error) {
            console.error('Error fetching enabled banners:', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // ===== TOGGLE BANNER (Enable / Disable) (Admin) =====
    static async toggleBanner(req, res) {
        try {
            const { id } = req.params;

            const banner = await BannerModel.findById(id);
            if (!banner) {
                return res.status(404).json({ success: false, message: 'Banner not found' });
            }

            banner.disable = !banner.disable;
            await banner.save();

            return res.status(200).json({
                success: true,
                message: `Banner ${banner.disable ? 'disabled' : 'enabled'} successfully`,
                data: banner
            });

        } catch (error) {
            console.error('Error toggling banner:', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // ===== DELETE BANNER (Admin) =====
    static async deleteBanner(req, res) {
        try {
            const { id } = req.params;

            const banner = await BannerModel.findByIdAndDelete(id);
            if (!banner) {
                return res.status(404).json({ success: false, message: 'Banner not found' });
            }

            return res.status(200).json({
                success: true,
                message: 'Banner deleted successfully'
            });

        } catch (error) {
            console.error('Error deleting banner:', error);
            return res.status(500).json({ success: false, message: error.message });
        }
    }
}

export default BannerController;
