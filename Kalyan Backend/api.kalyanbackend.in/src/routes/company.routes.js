import CompanyController from '../controllers/company.controller.js';
import authJwt from '../middlewares/auth.middleware.js';
import ObjectStorageService from '../middlewares/uploads.js';

export default function (app) {
    const apiVersion = process.env.API_VERSION || '/api/v1';

    // Public route to fetch company settings
    app.get(`${apiVersion}/company`, CompanyController.getCompanySettings);

    // Admin protected route to update company settings
    app.put(
        `${apiVersion}/admin/company`, 
        authJwt.isAdmin, 
        ObjectStorageService.s3Uploader().single("companyLogo"), 
        CompanyController.updateCompanySettings
    );

    app.patch(
        `${apiVersion}/admin/company/payment-gateway`,
        authJwt.isAdmin,
        CompanyController.updatePaymentGateway
    );

    app.patch(
        `${apiVersion}/admin/company/withdrawal-enabled`,
        authJwt.isAdmin,
        CompanyController.updateWithdrawalEnabled
    );
}
