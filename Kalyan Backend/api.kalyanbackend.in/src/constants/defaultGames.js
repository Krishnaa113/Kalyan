export const DEFAULT_GAMES = [
    { name: 'Single', rate: 10, returnMultiple: 9 },
    { name: 'Jodi', rate: 10, returnMultiple: 90 },
    { name: 'Single Patti', rate: 10, returnMultiple: 140 },
    { name: 'Double Patti', rate: 10, returnMultiple: 280 },
    { name: 'Triple Patti', rate: 10, returnMultiple: 600 },
    { name: 'Half Sangam', rate: 10, returnMultiple: 1000 },
    { name: 'Full Sangam', rate: 10, returnMultiple: 10000 },
];

export const ensureDefaultGames = async (GameModel) => {
    const existing = await GameModel.find();
    const existingNames = new Set(existing.map((g) => g.name.toLowerCase().trim()));

    for (const game of DEFAULT_GAMES) {
        if (!existingNames.has(game.name.toLowerCase())) {
            await GameModel.create({ ...game, isActive: true });
        }
    }
};
