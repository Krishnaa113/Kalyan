
import mongoose from "mongoose";

const walletSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users",
        required: true,
        unique: true
    },
    winningBalance: {
        type: Number,
        default: 0
    },
    depositBalance: {
        type: Number,
        default: 0
    },
    bonusBalance: {
        type: Number,
        default: 0
    },
    commissionBalance: {
        type: Number,
        default: 0
    },
    totalBalance: {
        type: Number,
        default: 0
    }
}, { timestamps: true });

// Pre-save hook to calculate total balance
walletSchema.pre('save', function(next) {
    this.totalBalance = this.winningBalance + this.depositBalance + this.bonusBalance + this.commissionBalance;
    next();
});

const Wallet = mongoose.model("Wallet", walletSchema);

export default Wallet;
