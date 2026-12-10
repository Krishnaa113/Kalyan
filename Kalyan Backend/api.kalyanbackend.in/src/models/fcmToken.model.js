import mongoose from "mongoose";

const fcmTokenSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    fcmToken: {
        type: String
    },
    deviceId: {
        type: String
    },
    isActive: {
        type: Boolean,
        default: true
    },
    userType: {
        type: String,
        enum: ["USER", "ADMIN"],
        default: "USER"
    }
}, { timestamps: true });

const FcmToken = mongoose.model("FcmToken", fcmTokenSchema);

export default FcmToken;