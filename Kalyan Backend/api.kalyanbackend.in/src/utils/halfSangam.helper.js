import { isValidAnk, isValidPanna } from './panna.helper.js';

/**
 * Half Sangam = a panna on one side and an ank on the other:
 * - PANNA_ANK: Open Panna + Close Ank  (bet "128-5")
 * - ANK_PANNA: Open Ank + Close Panna  (bet "1-357")
 * Result 128-15-357 → winning bets are 128-5 and 1-357.
 */
export const parseHalfSangam = (openPart, closePart) => {
    const open = String(openPart ?? '').trim();
    const close = String(closePart ?? '').trim();

    if (isValidPanna(open) && isValidAnk(close)) {
        return { valid: true, format: 'PANNA_ANK', openPart: open, closePart: close };
    }
    if (isValidAnk(open) && isValidPanna(close)) {
        return { valid: true, format: 'ANK_PANNA', openPart: open, closePart: close };
    }
    return {
        valid: false,
        message: 'Half Sangam needs Open Panna + Close Ank (e.g. 128-5) or Open Ank + Close Panna (e.g. 1-357).',
    };
};

/** result = { openPana, openDigit, closePana, closeDigit } */
export const isHalfSangamWin = (openPart, closePart, result) => {
    const bet = parseHalfSangam(openPart, closePart);
    if (!bet.valid || !result) return false;
    if (bet.format === 'PANNA_ANK') {
        return bet.openPart === result.openPana && bet.closePart === result.closeDigit;
    }
    return bet.openPart === result.openDigit && bet.closePart === result.closePana;
};

/** Display string for a declared result, e.g. "128-5 / 1-357". */
export const getHalfSangamResultDisplay = ({ openPana, openDigit, closePana, closeDigit } = {}) => {
    if (!/^\d{3}$/.test(String(openPana ?? '')) || !/^\d{3}$/.test(String(closePana ?? ''))) return null;
    if (!/^\d$/.test(String(openDigit ?? '')) || !/^\d$/.test(String(closeDigit ?? ''))) return null;
    return `${openPana}-${closeDigit} / ${openDigit}-${closePana}`;
};
