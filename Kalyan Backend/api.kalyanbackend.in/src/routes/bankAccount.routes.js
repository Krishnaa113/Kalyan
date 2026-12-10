import BankAccountController from '../controllers/bankAccount.controller.js';
import authJwt from '../middlewares/auth.middleware.js';

const apiVersion = process.env.API_VERSION || '/api/v1';

export default function(app) {
    app.post(`${apiVersion}/wallet/bank-accounts/add/:userId`, authJwt.selfOrAdmin, BankAccountController.addBankAccount);
    app.get(`${apiVersion}/wallet/bank-accounts/:userId`, authJwt.selfOrAdmin, BankAccountController.getBankAccounts);
    app.delete(`${apiVersion}/wallet/bank-accounts/:accountId`, authJwt.verifyToken, BankAccountController.deleteBankAccount);
};
