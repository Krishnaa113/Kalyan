// Run: node --test test/payout.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import CompanyModel from '../src/models/company.model.js';
import ResultController from '../src/controllers/result.controller.js';
import { getMarketRateGroup, getPayoutMultiplier, calculateWinAmount } from '../src/utils/payout.helper.js';

const defaults = CompanyModel.schema.path('gameRates').options.default;
const win = (rates, market, game, amount) =>
    calculateWinAmount(amount, getPayoutMultiplier(rates, defaults, getMarketRateGroup(market), ResultController.getRateKey(game)));

test('main market pays admin rate: bet ₹10 wins ₹v2', () => {
    const main = { displayGroup: 'home' };
    assert.equal(win(defaults, main, 'Single', 10), 100);
    assert.equal(win(defaults, main, 'Jodi', 10), 1000);
    assert.equal(win(defaults, main, 'Single Patti', 10), 1600);
    assert.equal(win(defaults, main, 'Double Patti', 10), 3200);
    assert.equal(win(defaults, main, 'Triple Patti', 10), 7000);
    assert.equal(win(defaults, main, 'Half Sangam', 10), 10000);
    assert.equal(win(defaults, main, 'Full Sangam', 10), 100000);
    assert.equal(win(defaults, main, 'Single', 25), 250);
});

test('starline and disawar use their own page; missing game falls back to main', () => {
    assert.equal(win(defaults, { isStarline: true }, 'Single Patti', 10), 1500);
    assert.equal(win(defaults, { displayGroup: 'disawar' }, 'Single', 10), 90);
    assert.equal(win(defaults, { displayGroup: 'disawar' }, 'Jodi', 10), 1000); // Gali Disawar Jodi row (default 10 → 1000)
});

test('admin-edited rates are used, including non-10 bases', () => {
    const rates = { main: { singleDigit: { v1: 10, v2: 95 }, jodiDigit: { v1: 1, v2: 90 } } };
    assert.equal(win(rates, {}, 'Single', 10), 95);
    assert.equal(win(rates, {}, 'Jodi', 10), 900);
    assert.equal(win({}, {}, 'Single', 10), 100); // nothing saved → built-in default
});

test('rate group matches the app list group (flag, saved group, then market name)', () => {
    assert.equal(getMarketRateGroup({ isStarline: true, displayGroup: 'home' }), 'starline');
    assert.equal(getMarketRateGroup({ displayGroup: 'starline' }), 'starline');
    assert.equal(getMarketRateGroup({ displayGroup: 'disawar' }), 'disawar');
    assert.equal(getMarketRateGroup({ name: 'Galli' }), 'disawar'); // old market without a saved group
    assert.equal(getMarketRateGroup({ name: 'Kalyan' }), 'main');
    assert.equal(getMarketRateGroup({ name: 'Haryana Aro' }), 'main'); // hidden markets use Main rates
});
