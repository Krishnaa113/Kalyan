import Company from '../models/company.model.js';

class CompanyController {
    
    // Get Company Settings (or create default if it doesn't exist)
    static async getCompanySettings(req, res) {
        try {
            let company = await Company.findOne();
            
            // Singleton pattern: if no document exists, create it
            if (!company) {
                company = await Company.create({});
            }
            
            return res.status(200).json({
                success: true,
                message: "Company settings retrieved successfully",
                data: company
            });
        } catch (error) {
            console.error('Error fetching company settings:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Update payment gateway only (JSON body — avoids multipart issues)
    static async updatePaymentGateway(req, res) {
        try {
            const raw = req.body?.paymentGateway;
            if (raw === undefined || raw === null || raw === '') {
                return res.status(400).json({
                    success: false,
                    message: 'paymentGateway is required (trustope or pay0)',
                });
            }

            const gateway = String(raw).toLowerCase().trim();
            if (gateway !== 'trustope' && gateway !== 'pay0') {
                return res.status(400).json({
                    success: false,
                    message: 'paymentGateway must be trustope or pay0',
                });
            }

            let company = await Company.findOne();
            if (!company) {
                company = new Company();
            }

            company.paymentGateway = gateway;
            await company.save();

            return res.status(200).json({
                success: true,
                message: `Payment gateway set to ${gateway}`,
                data: { paymentGateway: company.paymentGateway },
            });
        } catch (error) {
            console.error('Error updating payment gateway:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Update withdrawal enabled flag (JSON — saves immediately from admin toggle)
    static async updateWithdrawalEnabled(req, res) {
        try {
            const raw = req.body?.withdrawalEnabled;
            if (raw === undefined || raw === null) {
                return res.status(400).json({
                    success: false,
                    message: 'withdrawalEnabled is required (true or false)',
                });
            }

            const enabled = raw === true || raw === 'true';

            let company = await Company.findOne();
            if (!company) {
                company = new Company();
            }

            company.withdrawalEnabled = enabled;
            await company.save();

            return res.status(200).json({
                success: true,
                message: enabled ? 'Withdrawals enabled' : 'Withdrawals disabled',
                data: {
                    withdrawalEnabled: company.withdrawalEnabled,
                    withdrawalNotice: company.withdrawalNotice,
                },
            });
        } catch (error) {
            console.error('Error updating withdrawal enabled:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }

    // Update Company Settings (Admin only ideally)
    static async updateCompanySettings(req, res) {
        try {
            const updates = req.body;
            
            let company = await Company.findOne();
            if (!company) {
                company = new Company();
            }

            const allowedFields = [
                'phoneNo', 'whatsappNo', 'webUrl', 'email', 'termsCondition',
                'privacyPolicy', 'aboutUs', 'companyName', 'referralBalance',
                'withdrawalNotice', 'withdrawalEnabled', 'paymentGateway',
                'appLink', 'shareMessage', 'homeText',
            ];

            allowedFields.forEach((key) => {
                if (updates[key] !== undefined && updates[key] !== null) {
                    company[key] = updates[key];
                }
            });

            const nestedObjects = ['bankDetails', 'upiIds', 'maintenance', 'limits', 'contact', 'howToPlay', 'gameRates'];
            nestedObjects.forEach((key) => {
                if (updates[key] !== undefined && updates[key] !== null) {
                    let parsed = updates[key];
                    if (typeof parsed === 'string') {
                        try { parsed = JSON.parse(parsed); } catch (_) {}
                    }
                    if (parsed && typeof parsed === 'object') {
                        company[key] = { ...(company[key]?.toObject ? company[key].toObject() : company[key] || {}), ...parsed };
                        company.markModified(key);
                    }
                }
            });

            if (updates.paymentGateway !== undefined) {
                const gateway = String(updates.paymentGateway).toLowerCase().trim();
                company.paymentGateway = gateway === 'pay0' ? 'pay0' : 'trustope';
            }

            if (updates.withdrawalEnabled !== undefined) {
                const value = updates.withdrawalEnabled;
                company.withdrawalEnabled = value === true || value === 'true';
            }

            // Handle logo upload
            if (req.file && req.file.location) {
                company.companyLogo = req.file.location;
            }

            await company.save();

            return res.status(200).json({
                success: true,
                message: `Company settings updated successfully (gateway: ${company.paymentGateway})`,
                data: company
            });
        } catch (error) {
            console.error('Error updating company settings:', error);
            return res.status(500).json({ success: false, message: 'Internal server error', error: error.message });
        }
    }
}

export default CompanyController;
