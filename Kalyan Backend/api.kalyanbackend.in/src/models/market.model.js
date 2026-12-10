import mongoose from 'mongoose';

const marketSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    nameHindi: {
        type: String,
        default: ""
    },
    description: {
        type: String,
        default: ""
    },
    sourceId: {
        type: Number, // ID from external API
        unique: true,
        sparse: true
    },
    openTime: {
        type: String, // "09:30 AM" or HH:mm
        required: true
    },
    closeTime: {
        type: String, // "11:30 PM" or HH:mm
        required: true
    },
    status: {
        type: Boolean,
        default: true // true = active, false = inactive
    },
    isClosed: {
        type: Boolean,
        default: false // true if market is manually closed for the day
    },
    isStarline: {
        type: Boolean,
        default: false
    },
    displayGroup: {
        type: String,
        enum: ['home', 'disawar', 'starline'],
        default: 'home'
    },
    marketType:{
        type:String,
        enum: ['KalyanBoss', 'Others'],
        default: 'KalyanBoss'
    },
    gamesAllowed:[{type:String}],
    dayConfiguration: {
        type: Object, // Stores which days market is open { monday: 1, tuesday: 0 ... }
        default: {}
    },
    result:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Result'
    },
    openResult: {
        type: String,
        default: null
    },
    closeResult: {
        type: String,
        default: null
    },
    jodiResult: {
        type: String,
        default: null
    }
}, { timestamps: true });

const MarketModel = mongoose.model('Market', marketSchema);

export default MarketModel;
