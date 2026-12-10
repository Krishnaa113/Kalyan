import { getRateRows } from '../src/shared/utils/gameRates';

test('rate chart rows come from admin game rates', () => {
    const rows = getRateRows({
        singleDigit: { v1: 10, v2: 90 },
        jodiDigit: { v1: 10, v2: 1000 },
        doublePana: { v1: 10, v2: 1000 },
        fullSangam: { v1: 10 }, // incomplete → hidden
    });
    expect(rows).toEqual([
        { game: 'Single Digit', multiplier: '10 ka 90', rate: '9x' },
        { game: 'Jodi Digit', multiplier: '10 ka 1000', rate: '100x' },
        { game: 'Double Panna', multiplier: '10 ka 1000', rate: '100x' },
    ]);
    expect(getRateRows(undefined)).toEqual([]);
});

test('disawar chart shows only Single Digit and Jodi', () => {
    const rows = getRateRows({
        singleDigit: { v1: 10, v2: 90 },
        jodiDigit: { v1: 10, v2: 1000 },
        singlePana: { v1: 10, v2: 90 },
    }, 'disawar');
    expect(rows.map((r) => r.game)).toEqual(['Single Digit', 'Jodi Digit']);
});

test('starline chart shows only its 4 games', () => {
    const rows = getRateRows({
        singleDigit: { v1: 10, v2: 100 },
        jodiDigit: { v1: 10, v2: 1000 },
        singlePana: { v1: 10, v2: 1500 },
        doublePana: { v1: 10, v2: 3000 },
        triplePana: { v1: 10, v2: 7000 },
    }, 'starline');
    expect(rows.map((r) => r.game)).toEqual(['Single Digit', 'Single Panna', 'Double Panna', 'Triple Panna']);
});
