import ResultController from '../controllers/result.controller.js';
import authJwt from '../middlewares/auth.middleware.js';

export default function (app) {
    const apiVersion = process.env.API_VERSION || '/api/v1';

    // Public Route
    app.get(`${apiVersion}/results`, ResultController.getResults);
    // Trustope webhooks: caller must send TRUSTOPE_WEBHOOK_SECRET (x-webhook-key header or ?key=)
    app.post(`${apiVersion}/webhook/trustope-results`, ResultController.receiveTrustopeWebhook);
    // Trustope Market 2 (Disawar / satta) — same payload format as Market 1
    app.post(`${apiVersion}/webhook/trustope-disawar`, ResultController.receiveTrustopeWebhook);

    // Admin Route
    app.post(`${apiVersion}/admin/results/declare`, authJwt.isAdmin, ResultController.declareResult);
    app.post(`${apiVersion}/admin/results/auto-declare`, authJwt.isAdmin, ResultController.declareResult);
    app.post(`${apiVersion}/admin/results/sync-external`, authJwt.isAdmin, ResultController.syncExternalResults);
    app.post(`${apiVersion}/admin/results/manual-declare`, authJwt.isAdmin, ResultController.manualDeclareResult);
    app.post(`${apiVersion}/admin/results/recalculate-winners`, authJwt.isAdmin, ResultController.recalculateWinners);
    app.delete(`${apiVersion}/admin/results/:resultId`, authJwt.isAdmin, ResultController.deleteResultSession);
}
