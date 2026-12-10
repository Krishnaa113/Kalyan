
import WalletController from '../controllers/wallet.controller.js';
import authJwt from '../middlewares/auth.middleware.js';
import ObjectStorageService from '../middlewares/uploads.js';

const apiVersion = process.env.API_VERSION || '/api/v1';

export default function(app) {
    app.get(`${apiVersion}/wallet/:userId`, authJwt.selfOrAdmin, WalletController.getWallet);
    app.post(`${apiVersion}/wallet/add-money/:userId`, authJwt.selfOrAdmin, WalletController.addMoney);
    app.post(`${apiVersion}/wallet/deduct-money/:userId`, authJwt.isAdmin, WalletController.deductMoney);
    app.post(`${apiVersion}/admin/wallet/deduct-money/:userId`, authJwt.isAdmin, WalletController.deductMoney);
    app.post(`${apiVersion}/wallet/withdraw/:userId`, authJwt.selfOrAdmin, WalletController.withdrawMoney);
    app.post(`${apiVersion}/wallet/add-winning/:userId`, authJwt.isAdmin, WalletController.addWinning);
    app.post(`${apiVersion}/wallet/create/:userId`, authJwt.selfOrAdmin, WalletController.createWallet);
    app.get(`${apiVersion}/wallet/transactions/:userId`, authJwt.selfOrAdmin, WalletController.getUserTransactions);
    app.post(`${apiVersion}/verify-utr`, authJwt.verifyToken, WalletController.verifyUTR);
    app.post(
        `${apiVersion}/wallet/manual-deposit/:userId`,
        authJwt.selfOrAdmin,
        ObjectStorageService.s3Uploader().single('paymentProof'),
        WalletController.submitManualDeposit
    );

    // Payment Routes (gateway from admin company settings)
    app.post(`${apiVersion}/wallet/payment/create-order/:userId`, authJwt.selfOrAdmin, WalletController.createPaymentOrder);
    app.post(`${apiVersion}/wallet/payment/verify/:userId`, authJwt.selfOrAdmin, WalletController.verifyPayment);

    // Legacy Trustope routes (same handlers)
    app.post(`${apiVersion}/wallet/trustope/create-order/:userId`, authJwt.selfOrAdmin, WalletController.createTrustopeOrder);
    app.post(`${apiVersion}/wallet/trustope/verify-payment/:userId`, authJwt.selfOrAdmin, WalletController.verifyTrustopePayment);

    // Admin Routes for Withdrawal Requests
    app.get(`${apiVersion}/admin/withdrawal-requests`, authJwt.isAdmin, WalletController.getAllWithdrawalRequests);
    app.post(`${apiVersion}/admin/withdrawal-request/approve/:requestId`, authJwt.isAdmin, WalletController.approveWithdrawal);
    app.post(`${apiVersion}/admin/withdrawal-request/reject/:requestId`, authJwt.isAdmin, WalletController.rejectWithdrawal);
    
    // Admin Routes for Transactions
    app.get(`${apiVersion}/admin/transactions`, authJwt.isAdmin, WalletController.getAllTransactions);

    // Admin Routes for Deposit Requests
    app.get(`${apiVersion}/admin/deposit-requests`, authJwt.isAdmin, WalletController.getAllDepositRequests);
    app.get(`${apiVersion}/admin/wallet/admin-added`, authJwt.isAdmin, WalletController.getAdminAddedFunds);
    app.post(`${apiVersion}/admin/deposit-request/approve/:requestId`, authJwt.isAdmin, WalletController.approveDeposit);
    app.post(`${apiVersion}/admin/deposit-request/reject/:requestId`, authJwt.isAdmin, WalletController.rejectDeposit);
};
