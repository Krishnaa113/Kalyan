// Run: node --test test/settlementSafety.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import BetModel from '../src/models/bet.model.js';
import CompanyModel from '../src/models/company.model.js';
import GameModel from '../src/models/game.model.js';
import MarketModel from '../src/models/market.model.js';
import ResultModel from '../src/models/result.model.js';
import UserModel from '../src/models/users.model.js';
import WalletModel from '../src/models/wallet.model.js';
import BetController from '../src/controllers/bet.controller.js';
import ResultController from '../src/controllers/result.controller.js';
import ResultService from '../src/services/result.service.js';
import { betFieldsMatchSession } from '../src/utils/betGame.helper.js';

const makeRes = () => ({ code: 0, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; } });

test('bet fields must belong to the bet session', () => {
    assert.equal(betFieldsMatchSession('Single', 'open', { openDigit: '5' }), true);
    assert.equal(betFieldsMatchSession('Single', 'close', { closeDigit: '5' }), true);
    assert.equal(betFieldsMatchSession('Jodi', 'close', { closejodiDigit: '47' }), true);
    assert.equal(betFieldsMatchSession('Double Patti', 'close', { closeDoublePanna: '112' }), true);
    assert.equal(betFieldsMatchSession('Half Sangam', 'open', { openHalfSangam: '128', closeHalfSangam: '5' }), true);
    assert.equal(betFieldsMatchSession('Full Sangam', 'open', { openFullSangam: '128', closeFullSangam: '357' }), true);
    assert.equal(betFieldsMatchSession('Single', 'close', { openDigit: '5' }), false);
    assert.equal(betFieldsMatchSession('Single', 'open', { openDigit: '5', closeDigit: '6' }), false);
});

test('placeBet refuses an open number on a close bet without touching the wallet', async () => {
    let saved = false;
    UserModel.findById = async () => ({ _id: 'u' });
    CompanyModel.findOne = async () => null;
    MarketModel.findById = async () => ({ _id: 'm', name: 'Kalyan', status: true, displayGroup: 'home', openTime: '00:00:00', closeTime: '23:59:59' });
    ResultModel.findOne = async () => null;
    WalletModel.findOne = async () => ({ depositBalance: 100, winningBalance: 0, save: async () => { saved = true; } });
    GameModel.findById = async () => ({ name: 'Single' });
    const res = makeRes();
    await BetController.placeBet({
        userId: 'u', user: {}, body: { userId: 'u', marketId: 'm', gameId: 'g', amount: 10, time: '10:00:00', session: 'close', openDigit: '5' },
    }, res);
    assert.equal(res.code, 400);
    assert.match(res.body.message, /does not match/);
    assert.equal(saved, false);
});

test('disawar result never re-checks bets already settled on another day', async () => {
    let query;
    MarketModel.findById = async () => ({ _id: 'm', name: 'Galli', displayGroup: 'disawar', closeTime: '2026-09-02 23:15:00' });
    CompanyModel.findOne = () => ({ lean: async () => null });
    BetModel.find = async (q) => { query = q; return []; };
    await ResultController.calculateWinners('m', '2026-09-04', 'JODI', '18', true);
    assert.ok(query);
    for (const part of query.$or) assert.ok(part.date === '2026-09-04' || part.status === 'PENDING');
});

test('webhook is refused without the right key, accepted with it', async () => {
    let applied = 0;
    ResultService.applyTrustopePayload = async () => { applied += 1; return { success: true, updated: true, market: 'x' }; };
    const call = async (headers, query = {}) => {
        const res = makeRes();
        await ResultController.receiveTrustopeWebhook({ headers, query, body: {} }, res);
        return res.code;
    };
    delete process.env.TRUSTOPE_WEBHOOK_SECRET;
    assert.equal(await call({}), 403);
    process.env.TRUSTOPE_WEBHOOK_SECRET = 's3cret';
    assert.equal(await call({ 'x-webhook-key': 'wrong' }), 403);
    assert.equal(applied, 0);
    assert.equal(await call({ 'x-webhook-key': 's3cret' }), 200);
    assert.equal(await call({}, { key: 's3cret' }), 200);
    assert.equal(applied, 2);
});
