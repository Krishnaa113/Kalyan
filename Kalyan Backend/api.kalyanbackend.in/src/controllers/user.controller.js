
import User from '../models/users.model.js';
import jwt from 'jsonwebtoken';
import OtpUtility from '../utils/otp.util.js';
import FcmToken from '../models/fcmToken.model.js';
import Wallet from '../models/wallet.model.js';

class UserController {

    // send otp to user mobile number
    static async sendOtp(req, res) {
        try {
            const { mobile } = req.body;

            if (!mobile) {
                return res.status(400).json({ success: false, message: 'Mobile number is required' });
            }

            const otp = OtpUtility.generateOtp();
            console.log(`Generated OTP for ${mobile}: ${otp}`);

            let user = await User.findOne({ mobile });

            if (!user) {
                // Generate Referral Code
                const referralCode = Math.random().toString(36).substring(2, 8).toUpperCase();
                user = await User.create({ mobile, referralCode });
                // Create wallet for new user
                await Wallet.create({ userId: user._id });
            }

            user.otp = otp;
            await user.save();

            // define send sms logic here
            // await sendSms(mobile, `Your OTP is ${otp}`);

            return res.status(200).json({ 
                success: true,
                message: 'OTP sent successfully', 
                data: {
                    otp: otp 
                }
            });

        } catch (error) {
            console.error('Error in sendOtp:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // verify otp and generate token
    static async verifyOtp(req, res) {
        try {
            const { mobile, otp, fcmToken, deviceId } = req.body;

            if (!mobile || !otp) {
                return res.status(400).json({ success: false, message: 'Mobile and OTP are required' });
            }

            const user = await User.findOne({ mobile });

            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            if (user.otp !== otp) {
                return res.status(400).json({ success: false, message: 'Invalid OTP' });
            }

            // Clear OTP after successful verification
            user.otp = undefined;
            user.lastLogin = new Date();
            await user.save();

            if (user.disable) {
                return res.status(403).json({ success: false, message: 'Account disabled. Please contact support.' });
            }

            // Handle FCM Token
            if (fcmToken && deviceId) {
                let tokenDoc = await FcmToken.findOne({ deviceId });
                if (tokenDoc) {
                    tokenDoc.fcmToken = fcmToken;
                    tokenDoc.userId = user._id;
                    tokenDoc.isActive = true;
                    await tokenDoc.save();
                } else {
                    await FcmToken.create({
                        userId: user._id,
                        fcmToken,
                        deviceId,
                        isActive: true,
                        userType: 'USER'
                    });
                }
            }

            const token = jwt.sign(
                { userId: user._id, mobile: user.mobile },
                process.env.HASH_KEY || 'secret_key',
                { expiresIn: '30d' }
            );

            return res.status(200).json({
                success: true,
                message: 'Login successful',
                data: {
                    token,
                    user
                }
            });

        } catch (error) {
            console.error('Error in verifyOtp:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // update user profile
    static async updateProfile(req, res) {
        try {
            const { userId } = req.params; // Provided by auth middleware
            const updates = req.body;
            
            // Set isFirstUser to false
            updates.isFirstUser = false;

            // Check and validate referral code if provided
            const providedReferralCode = updates.referralCode;
            
            // Only validate and set referredBy if present in request and valid
            const user = await User.findById(userId);
            
            console.log("1");

            if(!user){
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            if (providedReferralCode) {
                const referringUser = await User.findOne({ referralCode: providedReferralCode });
                if (!referringUser) {
                    return res.status(400).json({ success: false, message: 'Invalid referral code' });
                }
                if (referringUser._id.toString() === userId) {
                    return res.status(400).json({ success: false, message: 'Cannot use your own referral code' });
                }
                user.referredBy = referringUser._id;
            }

            console.log("2");

            if(updates.name){
                user.name = updates.name;
            }
            if(updates.email){
                user.email = updates.email;
            }
            if(req.file){
                user.image = req.file.key;
            }

            console.log("3");
            user.isFirstUser = false;

            await user.save();

            console.log("4");

            return res.status(200).json({
                success: true,
                message: 'Profile updated successfully',
                data: user 
            });

        } catch (error) {
            console.error('Error in updateProfile:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // get user profile
    static async getProfile(req, res) {
        try {
            const userId = req.user.userId;
            const user = await User.findById(userId).lean();

            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            // Also fetch wallet to return complete profile information
            const wallet = await Wallet.findOne({ userId });
            if (wallet) {
                user.wallet = wallet;
            }

            return res.status(200).json({ 
                success: true,
                message: 'User profile retrieved',
                data: user 
            });

        } catch (error) {
             console.error('Error in getProfile:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // check if user exists by mobile number
    static async isUserExist(req, res) {
        try {
            const { mobile } = req.query; // Assuming query param based on GET request
            if (!mobile) {
                return res.status(400).json({ success: false, message: 'Mobile number is required' });
            }
            const user = await User.findOne({ mobile });
            if (user) {
                return res.status(200).json({ 
                    success: true, 
                    message: 'User found',
                    data: user   
                });
            } else {
                return res.status(200).json({ 
                    success: true, 
                    message: 'User not found',
                    data: user 
                });
            }
        } catch (error) {
            console.error('Error in isUserExist:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // register or login user
    static async registerLoginUser(req, res) {
        return UserController.sendOtp(req, res);
    }


    // get user by id
    static async getUserById(req, res) {
        try {
            const { userId } = req.params;
            const user = await User.findById(userId);

            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            return res.status(200).json({ 
                success: true,
                message: 'User retrieved',
                data: user 
            });

        } catch (error) {
             console.error('Error in getUserById:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // update user profile
    static async updateUserProfile(req, res) {
        try {
            const { userId } = req.params;
            const updates = req.body;
            
            // Handle file upload if present
            if (req.file) {
                updates.image = req.file.key; // S3 location
            }

            // Prevent updating restricted fields directly if needed
            delete updates.otp;
            
            // Set isFirstUser to false
            updates.isFirstUser = false;

            if (Object.prototype.hasOwnProperty.call(updates, 'disable')) {
                updates.disable = updates.disable === 'true' || updates.disable === true;
            }
            if (Object.prototype.hasOwnProperty.call(updates, 'bettingEnabled')) {
                updates.bettingEnabled = updates.bettingEnabled === 'true' || updates.bettingEnabled === true;
            }
            if (Object.prototype.hasOwnProperty.call(updates, 'transferEnabled')) {
                updates.transferEnabled = updates.transferEnabled === 'true' || updates.transferEnabled === true;
            }
            
            if (updates.status) {
                updates.status = updates.status; // Ensure status can be updated (Active/Inactive)
            }
            
            // If password update
            if (updates.password) {
                 const salt = await import('bcryptjs').then(m => m.default.genSalt(10));
                 updates.password = await import('bcryptjs').then(m => m.default.hash(updates.password, salt));
            }

            const user = await User.findByIdAndUpdate(userId, updates, { new: true });

            if (!user) {
                return res.status(404).json({ success: false, message: 'User not found' });
            }

            return res.status(200).json({
                success: true,
                message: 'Profile updated successfully',
                data: user 
            });

        } catch (error) {
            console.error('Error in updateUserProfile:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // get all users with pagination and search
    static async getAllUsers(req, res) {
        try {
            const { page = 1, limit = 10, search = '' } = req.query;
            const skip = (page - 1) * limit;
            const query = {};
            if (search) {
                query.$or = [
                    { name: { $regex: search, $options: 'i' } },
                    { mobile: { $regex: search, $options: 'i' } }
                ];
            }
            const users = await User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean();
            const totalUsers = await User.countDocuments(query);
            const wallets = await Wallet.find({ userId: { $in: users.map(u => u._id) } }).lean();
            const walletMap = new Map(wallets.map(w => [String(w.userId), w.totalBalance || 0]));
            const enrichedUsers = users.map(u => ({ ...u, balance: walletMap.get(String(u._id)) || 0 }));
            return res.status(200).json({ 
                success: true,
                message: 'Users retrieved',
                data: enrichedUsers,
                totalUsers,
                page,
                limit,
                totalPages: Math.ceil(totalUsers / limit)
            });
        } catch (error) {
            console.error('Error in getAllUsers:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // google login
    static async googleLogin(req, res) {
        // Implement Google Login logic here
        return res.status(501).json({ success: false, message: 'Google Login not implemented yet' });
    }

    // logout user
    static async logoutUser(req, res) {
        try {
             // Since JWT is stateless, client side handles token removal. 
             // We can just return success or blacklist token if we implemented a blacklist.
             return res.status(200).json({ success: true, message: 'Logout successful' });
        } catch (error) {
             console.error('Error in logoutUser:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }
}

export default UserController;
