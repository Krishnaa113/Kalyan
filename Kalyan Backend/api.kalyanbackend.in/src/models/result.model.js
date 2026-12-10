
import mongoose from 'mongoose';

const resultSchema = new mongoose.Schema({
    marketId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Market',
        required: true
    },
    date: {
        type: String, // "YYYY-MM-DD"
        required: true
    },
    openResult: { type: mongoose.Schema.Types.Mixed },   // { single, double, triple, digit }
    closeResult: { type: mongoose.Schema.Types.Mixed },  // { single, double, triple, digit }
    singleDigit: { type: String },
    jodiDigit: { type: String },
    singlePana: { type: String },
    doublePana: { type: String },
    triplePana: { type: String },
    halfSangam: { type: String },
    fullSangam: { type: String }
}, { timestamps: true });

// Composite index to ensure one result per market per day
resultSchema.index({ marketId: 1, date: 1 }, { unique: true });

const ResultModel = mongoose.model('Result', resultSchema);

export default ResultModel;
