import mongoose from 'mongoose';

const userQuerySchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Users', required: false },
    userName: { type: String, required: true, trim: true },
    mobile: { type: String, default: '' },
    email: { type: String, default: '' },
    query: { type: String, required: true },
    status: { type: String, enum: ['OPEN', 'RESOLVED'], default: 'OPEN' },
}, { timestamps: true });

export default mongoose.model('UserQuery', userQuerySchema);
