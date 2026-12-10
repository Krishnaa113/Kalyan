/**
 * Payout from admin Game Rates (company.gameRates): "v1 → v2" means bet ₹v1, win ₹v2.
 * winAmount = betAmount × v2 ÷ v1, using the market's group (main / starline / disawar).
 * A game missing from that group's page falls back to the Main rate, then to the built-in default.
 */
import { resolveMarketDisplayGroup } from '../constants/marketGroups.js';

/** Rate page for a market — same grouping the app uses to list it (Home / Starline / Gali Disawar). */
export const getMarketRateGroup = (market) => {
    const group = resolveMarketDisplayGroup(market);
    return group === 'starline' || group === 'disawar' ? group : 'main';
};

const rateOf = (entry) => {
    const v1 = Number(entry?.v1);
    const v2 = Number(entry?.v2);
    return v1 > 0 && v2 > 0 ? v2 / v1 : null;
};

export const getPayoutMultiplier = (gameRates, defaultRates, group, rateKey) =>
    rateOf(gameRates?.[group]?.[rateKey])
    ?? rateOf(gameRates?.main?.[rateKey])
    ?? rateOf(defaultRates?.main?.[rateKey])
    ?? 0;

export const calculateWinAmount = (amount, multiplier) =>
    Math.round(Number(amount) * multiplier * 100) / 100;
