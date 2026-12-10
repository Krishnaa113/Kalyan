import BannerController from '../controllers/banner.controller.js';
import authJwt from '../middlewares/auth.middleware.js';

import ObjectStorageService from "../middlewares/uploads.js";

export default function (app) {
    const apiVersion = process.env.API_VERSION || '/api/v1';

    // User Route - only enabled banners
    app.get(`${apiVersion}/banners`, BannerController.getEnabledBanners);

    // Admin Routes
    app.post(`${apiVersion}/admin/banners/add`,   
            ObjectStorageService.s3Uploader().single("image"),       authJwt.isAdmin, BannerController.addBanner);
    app.get(`${apiVersion}/admin/banners`,           authJwt.isAdmin, BannerController.getAllBannersAdmin);
    app.patch(`${apiVersion}/admin/banners/toggle/:id`, authJwt.isAdmin, BannerController.toggleBanner);
    app.delete(`${apiVersion}/admin/banners/:id`,    authJwt.isAdmin, BannerController.deleteBanner);
}
