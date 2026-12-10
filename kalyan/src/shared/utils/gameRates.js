// Same keys and order as the admin Game Rates pages (company.gameRates[group][key] = { v1, v2 }).
const RATE_LABELS = [
    ['singleDigit', 'Single Digit'],
    ['jodiDigit', 'Jodi Digit'],
    ['singlePana', 'Single Panna'],
    ['doublePana', 'Double Panna'],
    ['triplePana', 'Triple Panna'],
    ['halfSangam', 'Half Sangam'],
    ['fullSangam', 'Full Sangam'],
];

// Games each group offers (older saved rates for other games are ignored).
const GROUP_KEYS = {
    disawar: ['singleDigit', 'jodiDigit'],
    starline: ['singleDigit', 'singlePana', 'doublePana', 'triplePana'],
};

/** Rows for the rate chart: { game, multiplier: "10 ka 100", rate: "10x" }. Games without a rate are left out. */
export const getRateRows = (groupRates, group) =>
    RATE_LABELS.flatMap(([key, game]) => {
        if (GROUP_KEYS[group] && !GROUP_KEYS[group].includes(key)) return [];
        const v1 = Number(groupRates?.[key]?.v1);
        const v2 = Number(groupRates?.[key]?.v2);
        if (!(v1 > 0 && v2 > 0)) return [];
        return [{ game, multiplier: `${v1} ka ${v2}`, rate: `${Math.round((v2 / v1) * 10) / 10}x` }];
    });
