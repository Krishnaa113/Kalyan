import adminController from "../controllers/admin.controller.js";
import authJwt from "../middlewares/auth.middleware.js";
import ObjectStorageService from "../middlewares/uploads.js";
import DashboardController from "../controllers/dashboard.controller.js";

const apiVersion = process.env.API_VERSION || '/api/v1';

export default function (app) {
    // Admin login
    app.post(`${apiVersion}/admin/login`, adminController.login);

    // Admin profile routes
    app.get(
        `${apiVersion}/admin/get-profile/:id`,
        authJwt.isAdmin,
        adminController.getProfile
    );

    app.put(
        `${apiVersion}/admin/update-profile`,
        authJwt.isAdmin,
        ObjectStorageService.s3Uploader().single("image"),
        adminController.updateProfile
    );

    // Admin management routes (admin only)
    app.post(
        `${apiVersion}/admin/create`, authJwt.isAdmin,
        ObjectStorageService.s3Uploader().single("image"),
        adminController.createAdmin
    );

    app.get(
        `${apiVersion}/admin/get-all`,
        authJwt.isAdmin,
        adminController.getAllAdmins
    );

    app.get(
        `${apiVersion}/admin/get-by-id/:id`,
        authJwt.isAdmin,
        adminController.getAdminById
    );

    app.put(
        `${apiVersion}/admin/update-by-id/:id`,
        authJwt.isAdmin,
        ObjectStorageService.s3Uploader().single("image"),
        adminController.updateAdmin
    );

    app.delete(
        `${apiVersion}/admin/delete-by-id/:id`,
        authJwt.isAdmin,
        adminController.deleteAdmin
    );

    // Get user details for admin
    app.get(
        `${apiVersion}/admin/users/:userId`,
        authJwt.isAdmin,
        adminController.getUserDetailsForAdmin
    );

    // Admin Dashboard
    app.get(
        `${apiVersion}/admin/dashboard`,
        authJwt.isAdmin,
        DashboardController.getDashboardStats
    );

    app.get(
        `${apiVersion}/admin/dashboard/single-ank-bids`,
        authJwt.isAdmin,
        DashboardController.getSingleAnkBids
    );

    app.post(
        `${apiVersion}/admin/change-password`,
        authJwt.isAdmin,
        adminController.changePassword
    );

    app.get(
        `${apiVersion}/admin/users-unapproved`,
        authJwt.isAdmin,
        adminController.getUnapprovedUsers
    );

    app.post(
        `${apiVersion}/admin/users/:userId/logout`,
        authJwt.isAdmin,
        adminController.forceLogoutUser
    );
}
