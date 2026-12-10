
import AdminModel from "../models/admin.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { validateAdmin, validateAdminUpdate } from "../validators/admin.validator.js";
import FcmTokenModel from "../models/fcmToken.model.js";

class AdminController {
    
    // Create a new admin
    static async createAdmin(req, res) {
        try {
            // Validate request body
            const { error } = validateAdmin(req.body);
            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error.details.map(detail => detail.message).join(', ')
                });
            }

            // Check if admin with email or phone already exists
            const existingAdmin = await AdminModel.findOne({
                $or: [
                    { email: req.body.email }
                ]
            });

            if (existingAdmin) {
                return res.status(400).json({
                    success: false,
                    message: 'Admin with this email or phone already exists'
                });
            }

            // Hash the password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(req.body.password, salt);

            // Create new admin
            const admin = new AdminModel({
                ...req.body,
                password: hashedPassword
            });

            await admin.save();

            // Remove password from response
            const adminResponse = admin.toObject();
            delete adminResponse.password;

            return res.status(201).json({
                success: true,
                message: 'Admin created successfully',
                data: adminResponse
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Get all admins (with pagination)
    static async getAllAdmins(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const skip = (page - 1) * limit;

            const query = { disable: false };
            
            if (req.query.status) {
                query.status = req.query.status;
            }

            const [admins, total] = await Promise.all([
                AdminModel.find(query)
                    .select('-password')
                    .skip(skip)
                    .limit(limit)
                    .sort({ createdAt: -1 }),
                AdminModel.countDocuments(query)
            ]);

            return res.status(200).json({
                success: true,
                message: 'Admins fetched successfully',
                data: admins,
                pagination: {
                    total,
                    page,
                    pages: Math.ceil(total / limit),
                    limit
                }
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Get admin by ID
    static async getAdminById(req, res) {
        try {
            const admin = await AdminModel.findById(req.params.id).select('-password');
            
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    message: 'Admin not found'
                });
            }

            return res.status(200).json({
                success: true,
                data: admin
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Update admin
    static async updateAdmin(req, res) {
        try {
            // Validate request body
            const { error } = validateAdminUpdate(req.body);
            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error.details.map(detail => detail.message).join(', ')
                });
            }

            // Check if admin exists
            const admin = await AdminModel.findById(req.params.id);
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    message: 'Admin not found'
                });
            }

            // Check if email or phone is being updated to an existing one
            if (req.body.email || req.body.phone) {
                const existingAdmin = await AdminModel.findOne({
                    _id: { $ne: req.params.id },
                    $or: [
                        ...(req.body.email ? [{ email: req.body.email }] : []),
                        ...(req.body.phone ? [{ phone: req.body.phone }] : [])
                    ]
                });

                if (existingAdmin) {
                    return res.status(400).json({
                        success: false,
                        message: 'Email or phone already in use by another admin'
                    });
                }
            }

            // Hash password if it's being updated
            if (req.body.password) {
                const salt = await bcrypt.genSalt(10);
                req.body.password = await bcrypt.hash(req.body.password, salt);
            }

            // Update admin
            const updatedAdmin = await AdminModel.findByIdAndUpdate(
                req.params.id,
                { $set: req.body },
                { new: true, runValidators: true }
            ).select('-password');

            if(req.file){
                updatedAdmin.image = req.file.location;
                await updatedAdmin.save();
            }

            return res.status(200).json({
                success: true,
                message: 'Admin updated successfully',
                data: updatedAdmin
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Delete admin (soft delete)
    static async deleteAdmin(req, res) {
        try {
            const admin = await AdminModel.findByIdAndDelete(
                req.params.id
            );

            if (!admin) {
                return res.status(404).json({
                    success: false,
                    message: 'Admin not found'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Admin deleted successfully'
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Admin login
    static async login(req, res) {
        try {
            const identifier = (req.body.email || req.body.username || req.body.name || '').trim();
            const { password } = req.body;

            if (!identifier || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'Please provide username/email and password'
                });
            }

            // Find admin by email or name (case-insensitive)
            const escaped = identifier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const admin = await AdminModel.findOne({
                $or: [
                    { email: { $regex: new RegExp(`^${escaped}$`, 'i') } },
                    { name: { $regex: new RegExp(`^${escaped}$`, 'i') } },
                ]
            });

            if (!admin || admin.disable) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid credentials'
                });
            }

            // Check password
            const isMatch = await bcrypt.compare(password, admin.password);
            if (!isMatch) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid credentials'
                });
            }

            // Create token
            const token = jwt.sign(
                { id: admin._id, role: 'ADMIN' },
                process.env.HASH_KEY || 'your_jwt_secret',
                { expiresIn: '7d' }
            );

            // Save FCM Token if provided
            if (req.body.fcmToken) {
                const { fcmToken, deviceId } = req.body;
                
                // Check if token exists for this device/user
                let tokenEntry = await FcmTokenModel.findOne({ 
                    userId: admin._id, 
                    userType: 'Admin',
                    deviceId: deviceId||"" // Optional: scope by deviceId if you want multiple devices per admin
                });

                if (tokenEntry) {
                    tokenEntry.fcmToken = fcmToken;
                    await tokenEntry.save();
                } else {
                    await FcmTokenModel.create({
                        userId: admin._id,
                        userType: 'Admin',
                        fcmToken,
                        deviceId
                    });
                }
            }

            // Remove password from response
            const adminResponse = admin.toObject();
            delete adminResponse.password;

            return res.status(200).json({
                success: true,
                message: 'Login successful',
                token,
                data: adminResponse
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Get current admin profile
    static async getProfile(req, res) {
        try {

            const userId = req.params.id;
            const admin = await AdminModel.findById(userId).select('-password');
            
            if (!admin) {
                return res.status(404).json({
                    success: false,
                    message: 'Admin not found'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Admin profile fetched successfully',
                data: admin
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Update admin profile
    static async updateProfile(req, res) {
        try {
            // Remove restricted fields
            const { permissions, status, disable, ...updateData } = req.body;

            // Validate request body
            const { error } = validateAdminUpdate(updateData);
            if (error) {
                return res.status(400).json({
                    success: false,
                    message: error.details.map(detail => detail.message).join(', ')
                });
            }

            // If password is being updated, hash it
            if (updateData.password) {
                const salt = await bcrypt.genSalt(10);
                updateData.password = await bcrypt.hash(updateData.password, salt);
            }

            // Update admin
            const updatedAdmin = await AdminModel.findByIdAndUpdate(
                req.user.id,
                { $set: updateData },
                { new: true, runValidators: true }
            ).select('-password');

            return res.status(200).json({
                success: true,
                message: 'Profile updated successfully',
                data: updatedAdmin
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Change admin password
    static async changePassword(req, res) {
        try {
            const { oldPassword, newPassword } = req.body;
            if (!oldPassword || !newPassword) {
                return res.status(400).json({ success: false, message: 'Old password and new password are required' });
            }
            const admin = await AdminModel.findById(req.user.id);
            if (!admin) {
                return res.status(404).json({ success: false, message: 'Admin not found' });
            }
            const isMatch = await bcrypt.compare(oldPassword, admin.password);
            if (!isMatch) {
                return res.status(400).json({ success: false, message: 'Old password is incorrect' });
            }
            const salt = await bcrypt.genSalt(10);
            admin.password = await bcrypt.hash(newPassword, salt);
            await admin.save();
            return res.status(200).json({ success: true, message: 'Password updated successfully' });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get user details for admin (enriched with wallet, bank accounts, summary, bets, transactions)
    static async getUserDetailsForAdmin(req, res) {
        try {
            const [UserModel, WalletModel, BankAccountModel, WithdrawalRequestModel, BetModel, WalletTransactionModel, DepositRequestModel, momentMod] = await Promise.all([
                import('../models/users.model.js').then(m => m.default),
                import('../models/wallet.model.js').then(m => m.default),
                import('../models/bankAccount.model.js').then(m => m.default),
                import('../models/withdrawalRequest.model.js').then(m => m.default),
                import('../models/bet.model.js').then(m => m.default),
                import('../models/walletTransaction.model.js').then(m => m.default),
                import('../models/depositRequest.model.js').then(m => m.default),
                import('moment'),
            ]);
            const moment = momentMod.default;
            const userId = req.params.userId;
            const user = await UserModel.findById(userId);
            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            const todayStr = moment().utcOffset('+05:30').format('YYYY-MM-DD');
            const todayStart = moment().utcOffset('+05:30').startOf('day').toDate();

            const [wallet, bankAccounts, withdrawRequests, bets, transactions, depositRequests] = await Promise.all([
                WalletModel.findOne({ userId }),
                BankAccountModel.find({ userId }).sort({ createdAt: -1 }),
                WithdrawalRequestModel.find({ userId }).populate('bankAccountId').sort({ createdAt: -1 }),
                BetModel.find({ userId }).populate('marketId', 'name').populate('gameId', 'name').sort({ createdAt: -1 }).limit(200),
                WalletTransactionModel.find({ userId }).sort({ createdAt: -1 }).limit(200),
                DepositRequestModel.find({ userId, status: 'APPROVED' }),
            ]);

            const totalDeposit = depositRequests.reduce((s, d) => s + (d.amount || 0), 0)
                + transactions.filter(t => t.type === 'ADMIN_CREDIT' && t.status === 'SUCCESS').reduce((s, t) => s + (t.amount || 0), 0);
            const todayDeposit = depositRequests.filter(d => d.createdAt >= todayStart).reduce((s, d) => s + (d.amount || 0), 0)
                + transactions.filter(t => t.type === 'ADMIN_CREDIT' && t.status === 'SUCCESS' && t.createdAt >= todayStart).reduce((s, t) => s + (t.amount || 0), 0);
            const totalWithdrawal = withdrawRequests.filter(w => w.status === 'APPROVED').reduce((s, w) => s + (w.amount || 0), 0);
            const todayWithdrawal = withdrawRequests.filter(w => w.status === 'APPROVED' && w.createdAt >= todayStart).reduce((s, w) => s + (w.amount || 0), 0);
            const totalBet = bets.reduce((s, b) => s + (b.amount || 0), 0);
            const todayBet = bets.filter(b => b.date === todayStr).reduce((s, b) => s + (b.amount || 0), 0);
            const totalWin = bets.filter(b => b.status === 'WIN').reduce((s, b) => s + (b.winAmount || 0), 0);
            const todayWin = bets.filter(b => b.status === 'WIN' && b.date === todayStr).reduce((s, b) => s + (b.winAmount || 0), 0);

            return res.status(200).json({
                success: true,
                message: 'User details fetched successfully',
                data: {
                    user,
                    wallet,
                    bankAccounts,
                    withdrawRequests,
                    bets,
                    transactions,
                    summary: {
                        totalDeposit,
                        todayDeposit,
                        totalWithdrawal,
                        todayWithdrawal,
                        totalBet,
                        todayBet,
                        totalWin,
                        todayWin,
                    }
                }
            });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Force logout user (clear FCM tokens)
    static async forceLogoutUser(req, res) {
        try {
            const { userId } = req.params;
            await FcmTokenModel.updateMany({ userId }, { $set: { isActive: false } });
            return res.status(200).json({ success: true, message: 'User logged out from active devices' });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Get unapproved / disabled users
    static async getUnapprovedUsers(req, res) {
        try {
            const UserModel = await import('../models/users.model.js').then(m => m.default);
            const WalletModel = await import('../models/wallet.model.js').then(m => m.default);
            const users = await UserModel.find({
                $or: [{ disable: true }, { bettingEnabled: false }]
            }).sort({ createdAt: -1 }).lean();

            const wallets = await WalletModel.find({ userId: { $in: users.map(u => u._id) } }).lean();
            const walletMap = new Map(wallets.map(w => [String(w.userId), w.totalBalance || 0]));

            const enriched = users.map(u => ({ ...u, balance: walletMap.get(String(u._id)) || 0 }));
            return res.status(200).json({ success: true, data: enriched });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
    
}

export default AdminController;
