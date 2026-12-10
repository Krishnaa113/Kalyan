import mongoose from 'mongoose';

const gameSchema = new mongoose.Schema({
    name: {
        type: String, // "Single", "Jodi", "Single Patti", "Double Patti", "Triple Patti"
        required: true,
        unique: true
    },
    rate: {
        type: Number, // Payout rate (e.g., 9.5 for Single, 95 for Jodi)
        required: true
    },
    isActive: {
        type: Boolean,
        default: true
    },
    returnMultiple: {
        type: Number,
        default: 1
    }

}, { timestamps: true });

const GameModel = mongoose.model('Game', gameSchema);

export default GameModel;
