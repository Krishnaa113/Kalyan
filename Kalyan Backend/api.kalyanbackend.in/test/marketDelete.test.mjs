import test from 'node:test';
import assert from 'node:assert/strict';
import BetModel from '../src/models/bet.model.js';
import MarketModel from '../src/models/market.model.js';
import MarketController from '../src/controllers/market.controller.js';

const call = async () => {
    const res = { code: 0, body: null, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } };
    await MarketController.deleteMarket({ params: { id: '507f1f77bcf86cd799439011' } }, res);
    return res;
};

test('market with pending bets cannot be deleted; otherwise it is', async () => {
    let deleted = false;
    MarketModel.findByIdAndDelete = async () => { deleted = true; return { _id: 'x' }; };

    BetModel.countDocuments = async () => 3;
    const blocked = await call();
    assert.equal(blocked.code, 400);
    assert.equal(deleted, false);

    BetModel.countDocuments = async () => 0;
    const ok = await call();
    assert.equal(ok.code, 200);
    assert.equal(deleted, true);
});

test('moving a market to another group: refused with pending bets, sets Starline flag', async () => {
    let saved = null;
    MarketModel.findById = () => ({ lean: async () => ({ name: 'Shri ganesh', displayGroup: 'home' }) });
    MarketModel.findByIdAndUpdate = async (_id, data) => { saved = data; return { _id, ...data }; };
    const update = async (body) => {
        const res = { code: 0, status(c) { this.code = c; return this; }, json() { return this; } };
        await MarketController.updateMarket({ params: { id: '507f1f77bcf86cd799439011' }, body }, res);
        return res.code;
    };

    BetModel.countDocuments = async () => 2;
    assert.equal(await update({ displayGroup: 'disawar' }), 400);
    assert.equal(saved, null);
    assert.equal(await update({ displayGroup: 'home' }), 200); // same group: allowed
    assert.equal(saved.isStarline, false);

    BetModel.countDocuments = async () => 0;
    assert.equal(await update({ displayGroup: 'starline' }), 200);
    assert.equal(saved.isStarline, true);
});
