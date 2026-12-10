// Run: node --test test/gameRules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateBetNumberForGame as check } from '../src/utils/betGame.helper.js';
import { getPannaType, getAnkFromPanna } from '../src/utils/panna.helper.js';
import { isHalfSangamWin, getHalfSangamResultDisplay } from '../src/utils/halfSangam.helper.js';
import ResultController from '../src/controllers/result.controller.js';

const ok = (game, n) => assert.equal(check(game, n).valid, true, `${game} ${n} should be valid`);
const bad = (game, n) => assert.equal(check(game, n).valid, false, `${game} ${n} should be invalid`);

test('panna list sizes: 120 SP, 90 DP, 10 TP', () => {
    const counts = { SP: 0, DP: 0, TP: 0 };
    for (let n = 0; n <= 999; n++) {
        const type = getPannaType(String(n).padStart(3, '0'));
        if (type) counts[type] += 1;
    }
    assert.deepEqual(counts, { SP: 120, DP: 90, TP: 10 });
});

test('single ank 0–9', () => {
    ['0', '5', '9'].forEach((n) => ok('Single', n));
    ['12', 'a', ''].forEach((n) => bad('Single', n));
});

test('jodi 00–99', () => {
    ['00', '47', '99'].forEach((n) => ok('Jodi', n));
    ['5', '100'].forEach((n) => bad('Jodi', n));
});

test('single / double / triple panna', () => {
    ['123', '128', '347', '579', '190'].forEach((n) => ok('Single Patti', n));
    ['321', '112', '111'].forEach((n) => bad('Single Patti', n));
    ['112', '225', '550', '778', '100'].forEach((n) => ok('Double Patti', n));
    ['121', '055', '123', '111'].forEach((n) => bad('Double Patti', n));
    ['000', '111', '777', '999'].forEach((n) => ok('Triple Patti', n));
    ['112', '123'].forEach((n) => bad('Triple Patti', n));
});

test('half sangam formats', () => {
    ok('Half Sangam', '128-5'); // Open Panna + Close Ank
    ok('Half Sangam', '1-357'); // Open Ank + Close Panna
    ['10', '128-357', '1-5', '321-5'].forEach((n) => bad('Half Sangam', n));
});

test('full sangam: any valid panna on both sides', () => {
    ok('Full Sangam', '128-357');
    ok('Full Sangam', '550-777'); // DP / TP allowed
    ['128-5', '321-357'].forEach((n) => bad('Full Sangam', n));
});

test('result 128-15-357 settles half sangam correctly', () => {
    assert.equal(getAnkFromPanna('128'), '1');
    const parts = ResultController.getHalfSangamResultParts({
        openResult: { single: '128', digit: '1' },
        closeResult: { single: '357', digit: '5' },
    });
    assert.deepEqual(parts, { openPana: '128', openDigit: '1', closePana: '357', closeDigit: '5' });
    assert.equal(isHalfSangamWin('128', '5', parts), true);
    assert.equal(isHalfSangamWin('1', '357', parts), true);
    assert.equal(isHalfSangamWin('128', '4', parts), false);
    assert.equal(isHalfSangamWin('2', '357', parts), false);
    assert.equal(isHalfSangamWin('10', undefined, parts), false); // old 0–27 bet
    assert.equal(getHalfSangamResultDisplay(parts), '128-5 / 1-357');
});

test('no half sangam settlement before both pannas are declared', () => {
    assert.equal(ResultController.getHalfSangamResultParts({ openResult: { single: '128', digit: '1' } }), null);
    assert.equal(ResultController.getHalfSangamResultParts({
        openResult: { single: '128', digit: '1' },
        closeResult: { single: '***', digit: '5' },
    }), null);
});

test('gali/disawar markets allow only Jodi and Single Digit', async () => {
    const { isGameAllowedForMarket } = await import('../src/utils/betGame.helper.js');
    const disawar = { displayGroup: 'disawar' };
    ['Jodi', 'Jodi Digit', 'Single', 'Single Digit'].forEach((g) => assert.equal(isGameAllowedForMarket(disawar, g), true, g));
    ['Single Patti', 'Double Patti', 'Triple Patti', 'Half Sangam', 'Full Sangam'].forEach((g) => assert.equal(isGameAllowedForMarket(disawar, g), false, g));
    assert.equal(isGameAllowedForMarket({ displayGroup: 'home' }, 'Full Sangam'), true);
});

test('starline markets allow only the games on the Starline rate page', async () => {
    const { isGameAllowedForMarket } = await import('../src/utils/betGame.helper.js');
    const starline = { isStarline: true, displayGroup: 'starline' };
    ['Single', 'Single Patti', 'Double Patti', 'Triple Patti'].forEach((g) => assert.equal(isGameAllowedForMarket(starline, g), true, g));
    ['Jodi', 'Half Sangam', 'Full Sangam'].forEach((g) => assert.equal(isGameAllowedForMarket(starline, g), false, g));
});
