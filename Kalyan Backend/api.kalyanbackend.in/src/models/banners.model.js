import mongoose from "mongoose";

const bannerSchema = new mongoose.Schema({
    name:{
        type: String,
        
    },
    image:{
        type: String,
        
    },
    displayOrder: {
        type: Number,
        default: 1
    },
    type: {
        type: String,
        enum: ['SLIDER', 'QR_CODE'],
        default: 'SLIDER'
    },
    disable:{
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

export default mongoose.model('Banners', bannerSchema);