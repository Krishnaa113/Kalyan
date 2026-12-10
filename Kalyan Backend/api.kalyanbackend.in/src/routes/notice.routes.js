import NoticeController from '../controllers/notice.controller.js';
import authJwt from '../middlewares/auth.middleware.js';

export default function (app) {
    const apiVersion = process.env.API_VERSION || '/api/v1';

    app.get(`${apiVersion}/notices`, NoticeController.getActiveNotices);
    app.get(`${apiVersion}/admin/notices`, authJwt.isAdmin, NoticeController.getNotices);
    app.post(`${apiVersion}/admin/notices`, authJwt.isAdmin, NoticeController.createNotice);
    app.put(`${apiVersion}/admin/notices/:id`, authJwt.isAdmin, NoticeController.updateNotice);
    app.patch(`${apiVersion}/admin/notices/toggle/:id`, authJwt.isAdmin, NoticeController.toggleNotice);
    app.delete(`${apiVersion}/admin/notices/:id`, authJwt.isAdmin, NoticeController.deleteNotice);

    app.get(`${apiVersion}/admin/queries`, authJwt.isAdmin, NoticeController.getUserQueries);
    app.post(`${apiVersion}/queries`, authJwt.verifyToken, NoticeController.createUserQuery);
}
