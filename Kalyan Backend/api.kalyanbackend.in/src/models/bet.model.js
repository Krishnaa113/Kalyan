import mongoose from 'mongoose';

const betSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Users',
        required: true
    },
    marketId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Market',
        required: true
    },
    gameId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Game',
        required: true
    },
    gameName: {
        type: String, // Store name for easier query
        required: true
    },


    //single game
    openDigit: {
        type: String,  // 1 digit number
    },
    closeDigit: {
        type: String,  // 1 digit number
    },

    //jodi game
    openjodiDigit: {
        type: String,   // 2 digit number
    },
    closejodiDigit: {
        type: String,   // 2 digit number
    },

    //single panna
    openSinglePanna: {
        type: String, // 3 digit number
    },
    closeSinglePanna: {
        type: String, // 3 digit number
    },

    //double panna
    openDoublePanna: {
        type: String, // 3 digit number
    },
    closeDoublePanna: {
        type: String, // 3 digit number
    },

    //triple panna
    openTriplePanna: {
        type: String, // 3 digit number
    },
    closeTriplePanna: {
        type: String, // 3 digit number
    },

    //half sangam
    openHalfSangam: {
        type: String, // 1 digit number
    },
    closeHalfSangam: {
        type: String, // 3 digit number
    },

    //full sangam
    openFullSangam: {
        type: String, // 3 digit number
    },
    closeFullSangam: {
        type: String, // 3 digit number
    },

    betNumber: {
        type: String,
    },
    session: {
        type: String,
        enum: ['open', 'close'],
    },
   
    //bet amount
    amount: {
        type: Number,
        required: true,
        min: 1
    },

    status: {
        type: String,
        enum: ['PENDING', 'WIN', 'LOSS', 'REFUND'],
        default: 'PENDING'
    },
    winAmount: {
        type: Number,
        default: 0
    },
    date: {
        type: String, // "YYYY-MM-DD" format for easier grouping
        required: true
    },
    time:{
        type: String, // "HH:mm" format for easier grouping
    },
    resultNumber: {
        type: String, // Stores the actual result number that came out
        default: null
    }
}, { timestamps: true });

const BetModel = mongoose.model('Bet', betSchema);

export default BetModel;
