/**
 * Panna rules (standard matka):
 * - A panna is 3 digits written in ascending order, with 0 counted as the highest digit
 *   (e.g. 128, 190, 550, 000). So 321 or 019 are not valid pannas.
 * - SP (Single Panna): all 3 digits different  → 120 pannas
 * - DP (Double Panna): one digit twice          →  90 pannas
 * - TP (Triple Panna): all 3 digits same         →  10 pannas
 * - Ank of a panna = last digit of its digit sum (128 → 11 → 1).
 */

const digitOrder = (d) => (d === '0' ? 10 : Number(d));

export const isPannaFormat = (value) => {
    const s = String(value ?? '');
    if (!/^\d{3}$/.test(s)) return false;
    return digitOrder(s[0]) <= digitOrder(s[1]) && digitOrder(s[1]) <= digitOrder(s[2]);
};

/** 'SP' | 'DP' | 'TP' for a valid panna, otherwise null. */
export const getPannaType = (value) => {
    if (!isPannaFormat(value)) return null;
    const unique = new Set(String(value)).size;
    return unique === 3 ? 'SP' : unique === 2 ? 'DP' : 'TP';
};

export const isValidPanna = (value) => getPannaType(value) !== null;

export const isValidAnk = (value) => /^\d$/.test(String(value ?? ''));

export const getAnkFromPanna = (pana) => {
    const digits = String(pana ?? '').replace(/\D/g, '');
    if (!digits) return null;
    return String(digits.split('').reduce((sum, d) => sum + Number(d), 0) % 10);
};
