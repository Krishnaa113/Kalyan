
import GameModel from '../models/game.model.js';
import { ensureDefaultGames } from '../constants/defaultGames.js';

class GameController {

    // Get all game types
    static async getAllGames(req, res) {
        try {
            await ensureDefaultGames(GameModel);

            const games = await GameModel.find({ isActive: true }).sort({ createdAt: 1 });

            if (games.length === 0) {
                return res.status(404).json({ success: false, message: 'No games found' });
            }

            return res.status(200).json({
                success: true,
                message: 'Games retrieved successfully',
                data: games
            });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Update Game Rate (Admin)
    static async updateGameRate(req, res) {
        try {
            const { id } = req.params;

            const game = await GameModel.findByIdAndUpdate(id, req.body, { new: true });

            if (!game) {
                return res.status(404).json({ success: false, message: 'Game not found' });
            }

            return res.status(200).json({
                success: true,
                message: 'Game rate updated successfully',
                data: game
            });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }
    // Create Game (Admin)
    static async createGame(req, res) {
        try {
            const { name, rate, returnMultiple } = req.body;

            if (!name || !rate || !returnMultiple) {
                return res.status(400).json({ success: false, message: 'Name , returnMultiple and rate are required' });
            }

            const existingGame = await GameModel.findOne({ name });
            if (existingGame) {
                return res.status(400).json({ success: false, message: 'Game already exists' });
            }

            const game = await GameModel.create({ name, rate, returnMultiple });

            return res.status(201).json({
                success: true,
                message: 'Game created successfully',
                data: game
            });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Update Game Status (Admin)
    static async updateGameStatus(req, res) {
        try {
            const { id } = req.params;
            const { isActive } = req.body;

            if (typeof isActive === 'undefined') {
                 return res.status(400).json({ success: false, message: 'isActive status is required' });
            }

            const game = await GameModel.findByIdAndUpdate(id, { isActive }, { new: true });

            if (!game) {
                return res.status(404).json({ success: false, message: 'Game not found' });
            }

            return res.status(200).json({
                success: true,
                message: 'Game status updated successfully',
                data: game
            });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    // Delete Game (Admin)
    static async deleteGame(req, res) {
        try {
            const { id } = req.params;

            const game = await GameModel.findByIdAndDelete(id);

            if (!game) {
                return res.status(404).json({ success: false, message: 'Game not found' });
            }

            return res.status(200).json({
                success: true,
                message: 'Game deleted successfully'
            });

        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

    //get  all games for admin even isACTive faalse with pagination
    static async getALLGamesForAdmin(req, res) {
        try {
            await ensureDefaultGames(GameModel);

            const { page = 1, limit = 10 } = req.query;
            const skip = (page - 1) * limit;

            const games = await GameModel.find().sort({ name: 1 }).skip(skip).limit(limit);

            return res.status(200).json({
                success: true,
                message: 'Games retrieved successfully',
                data: games
            });
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    }

}

export default GameController;
