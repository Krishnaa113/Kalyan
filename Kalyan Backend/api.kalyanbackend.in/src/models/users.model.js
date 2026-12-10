import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

    name: {
        type: String
    },
    email: {
        type: String,
    },
    mobile: {
        type: String
    },
    image: {
        type: String,
    },
    isFirstUser: {
        type: Boolean,
        default: true
    },
    disable:{
        type: Boolean,
        default: false
    },
    lastLogin:{
        type: Date,
        default: Date.now
    },
    otp: {
        type: String
    },
    referralCode: {
        type: String,
        unique: true
    },
    referredBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Users'
    },
    referralWallet: {
        type: Number,
        default: 0
    },
    points: {
        type: Number,
        default: 0
    },
    isFirstBet: {
        type: Boolean,
        default: true
    },
    bettingEnabled: {
        type: Boolean,
        default: true
    },
    transferEnabled: {
        type: Boolean,
        default: false
    },
    securityPin: {
        type: String,
        default: "1234"
    },
    address: {
        district: { type: String, default: "" },
        flatNo: { type: String, default: "" },
        lane1: { type: String, default: "" },
        lane2: { type: String, default: "" },
        area: { type: String, default: "" },
        pinCode: { type: String, default: "" },
        state: { type: String, default: "" }
    },
    upiDetails: {
        phonePe: { type: String, default: "" },
        googlePay: { type: String, default: "" },
        paytm: { type: String, default: "" }
    }

}, {timestamps: true});


const User = mongoose.model("Users", userSchema);

export default User;
