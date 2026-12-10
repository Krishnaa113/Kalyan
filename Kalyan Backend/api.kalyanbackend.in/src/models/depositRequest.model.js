
import mongoose from "mongoose";

const depositRequestSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users", // Check if model name is "Users" or "User" - typically "User" but specific file uses "Users" ref in wallet.model lines 7 and 12. Let's consistency check.
        required: true
    },
    walletId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Wallet",
        required: true
    },
    transactionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "WalletTransaction",
        required: false
    },
    amount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ['PENDING', 'APPROVED', 'REJECTED'],
        default: 'PENDING'
    },
    adminRemark: {
        type: String
    },
    paymentProof: {
        type: String // URL to image/screenshot
    },
    paymentMethod: {
        type: String // e.g. "UPI", "Bank Transfer"
    },
    utrNumber: {
        type: String // UTR typically unique
    }
}, { timestamps: true });

const DepositRequest = mongoose.model("DepositRequest", depositRequestSchema);

export default DepositRequest;
