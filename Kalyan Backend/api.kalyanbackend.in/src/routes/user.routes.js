import userAuthController from "../controllers/user.controller.js";
import authJwt from "../middlewares/auth.middleware.js";
import ObjectStorageService from "../middlewares/uploads.js";

const apiVersion = process.env.API_VERSION || '/api/v1';

export default function (app) {
    //send otp
    app.post(`${apiVersion}/auth/send-otp`, userAuthController.sendOtp);
    
    // Check if user exists
    app.get(`${apiVersion}/auth/user-exists`, userAuthController.isUserExist);
    
    // Register or login user
    app.post(`${apiVersion}/auth/register-login`, userAuthController.registerLoginUser);
    
    // Verify OTP
    app.post(`${apiVersion}/auth/verify-otp`, userAuthController.verifyOtp);
    
    // Get user by ID
    app.get(`${apiVersion}/users/:userId`, authJwt.selfOrAdmin, userAuthController.getUserById);

    // Update user profile
    app.put(
        `${apiVersion}/users/update/:userId`,
        authJwt.selfOrAdmin,
        ObjectStorageService.s3Uploader().single("image"),
        userAuthController.updateProfile
    );

    // Get all users
    app.get(`${apiVersion}/AllUsers`, authJwt.isAdmin, userAuthController.getAllUsers);

    // Logout user
    app.post(`${apiVersion}/auth/logout`, authJwt.verifyToken, userAuthController.logoutUser);
}
