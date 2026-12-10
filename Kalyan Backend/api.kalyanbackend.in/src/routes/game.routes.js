
import GameController from '../controllers/game.controller.js';
import authJwt from '../middlewares/auth.middleware.js';

export default function (app) {
    const apiVersion = process.env.API_VERSION || '/api/v1';

    // Public/User Route to fetch games and rates
    app.get(`${apiVersion}/games`, GameController.getAllGames);

    // Admin Route to update rates
    app.put(`${apiVersion}/admin/games/:id`, authJwt.isAdmin, GameController.updateGameRate);

    // Admin Route to create game
    app.post(`${apiVersion}/admin/games`, authJwt.isAdmin, GameController.createGame);

    // Admin Route to update game status
    app.put(`${apiVersion}/admin/games/status/:id`, authJwt.isAdmin, GameController.updateGameStatus);

    // Admin Route to delete game
    app.delete(`${apiVersion}/admin/games/delete/:id`, authJwt.isAdmin, GameController.deleteGame);

    // Admin Route to get all games even isACTive faalse with pagination
    app.get(`${apiVersion}/admin/games/all`, authJwt.isAdmin, GameController.getALLGamesForAdmin);
}
