import mongoose from "mongoose";

const bankAccountSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users",
        required: true
    },
    accountHolderName: {
        type: String
    },
    bankName: {
        type: String
    },
    ifscCode: {
        type: String
    },
    accountNumber: {
        type: String
    },
    upiId: {
        type: String
    },
    mobileNumber: {
        type: String
    },
    type: {
        type: String,
        enum: ['UPI', 'MOBILE'],
        required: true
    }
}, { timestamps: true });

const BankAccount = mongoose.model("BankAccount", bankAccountSchema);

export default BankAccount;
