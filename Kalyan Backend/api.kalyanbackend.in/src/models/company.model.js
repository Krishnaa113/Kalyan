import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
    phoneNo: {
        type: String,
        default: ""
    },
    whatsappNo: {
        type: String,
        default: ""
    },
    webUrl: {
        type: String,
        default: ""
    },
    email: {
        type: String,
        default: ""
    },
    termsCondition: {
        type: String,
        default: ""
    },
    privacyPolicy: {
        type: String,
        default: ""
    },
    aboutUs: {
        type: String,
        default: ""
    },
    companyName: {
        type: String,
        default: "KalyanBoss"
    },
    companyLogo: {
        type: String,
        default: ""
    },
    referralBalance:{
        type:String,
        default:100
    },
    withdrawalNotice: {
        type: String,
        default: "Withdrawals are allowed only between 9:00 AM and 12:00 PM.\nMinimum withdrawal amount: ₹200"
    },
    withdrawalEnabled: {
        type: Boolean,
        default: true // true = withdrawals open, false = withdrawals blocked globally
    },
    /** Active deposit payment gateway for mobile app */
    paymentGateway: {
        type: String,
        enum: ['trustope', 'pay0'],
        default: 'trustope',
    },
    bankDetails: {
        accountHolderName: { type: String, default: "" },
        accountNumber: { type: String, default: "" },
        ifscCode: { type: String, default: "" },
    },
    appLink: { type: String, default: "" },
    shareMessage: { type: String, default: "" },
    upiIds: {
        googlePay: { type: String, default: "" },
        phonePe: { type: String, default: "" },
        other: { type: String, default: "" },
    },
    maintenance: {
        message: { type: String, default: "App Under Maintenance Contact with Customer care support." },
        enabled: { type: Boolean, default: false },
    },
    limits: {
        minDeposit: { type: Number, default: 100 },
        maxDeposit: { type: Number, default: 1000000 },
        minWithdrawal: { type: Number, default: 500 },
        maxWithdrawal: { type: Number, default: 100000 },
        minTransfer: { type: Number, default: 100 },
        maxTransfer: { type: Number, default: 100000 },
        minBid: { type: Number, default: 10 },
        maxBid: { type: Number, default: 500000 },
        welcomeBonus: { type: Number, default: 4 },
        withdrawOpenTime: { type: String, default: "09:00" },
        withdrawCloseTime: { type: String, default: "14:00" },
        globalBetting: { type: Boolean, default: true },
    },
    contact: {
        mobile: { type: String, default: "" },
        telegramMobile: { type: String, default: "" },
        whatsapp: { type: String, default: "" },
        landline1: { type: String, default: "" },
        landline2: { type: String, default: "" },
        email1: { type: String, default: "" },
        email2: { type: String, default: "" },
        facebook: { type: String, default: "" },
        twitter: { type: String, default: "" },
        youtube: { type: String, default: "" },
        googlePlus: { type: String, default: "" },
        instagram: { type: String, default: "" },
        latitude: { type: String, default: "" },
        longitude: { type: String, default: "" },
        address: { type: String, default: "" },
    },
    homeText: { type: String, default: "" },
    howToPlay: {
        content: { type: String, default: "" },
        videoLink: { type: String, default: "" },
    },
    gameRates: {
        type: Object,
        default: {
            main: {
                singleDigit: { v1: 10, v2: 100 },
                jodiDigit: { v1: 10, v2: 1000 },
                singlePana: { v1: 10, v2: 1600 },
                doublePana: { v1: 10, v2: 3200 },
                triplePana: { v1: 10, v2: 7000 },
                halfSangam: { v1: 10, v2: 10000 },
                fullSangam: { v1: 10, v2: 100000 },
            },
            starline: {
                singleDigit: { v1: 10, v2: 100 },
                singlePana: { v1: 10, v2: 1500 },
                doublePana: { v1: 10, v2: 3000 },
                triplePana: { v1: 10, v2: 7000 },
            },
            disawar: {
                singleDigit: { v1: 10, v2: 90 },
                jodiDigit: { v1: 10, v2: 1000 },
            },
        },
    },
}, { timestamps: true });

const Company = mongoose.model('Company', companySchema);

export default Company;
