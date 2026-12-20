import { parseHalfSangam } from './halfSangam.helper.js';
import { getPannaType } from './panna.helper.js';
import { getMarketRateGroup } from './payout.helper.js';

const normalizeGameName = (name) =>
    (name || '').toLowerCase().trim().replace(/\s+/g, ' ');

export const isHalfSangamGame = (gameName) => {
    const name = normalizeGameName(gameName);
    return name.includes('half') && name.includes('sangam');
};

export const isFullSangamGame = (gameName) => {
    const name = normalizeGameName(gameName);
    return name.includes('full') && name.includes('sangam');
};

export const isSangamGame = (gameName) =>
    isHalfSangamGame(gameName) || isFullSangamGame(gameName);

export const formatSangamNumber = (openPart, closePart) =>
    `${String(openPart)}-${String(closePart)}`;

export const parseSangamNumber = (value) => {
    const s = String(value ?? '').trim();
    if (!s.includes('-')) return null;
    const [partA, partB] = s.split('-').map((p) => p.trim().replace(/\D/g, ''));
    if (!partA || !partB) return null;
    return { openPart: partA, closePart: partB };
};

export const validateSangamBet = (gameName, openPart, closePart) => {
    const open = String(openPart ?? '').replace(/\D/g, '');
    const close = String(closePart ?? '').replace(/\D/g, '');

    if (isFullSangamGame(gameName)) {
        if (!getPannaType(open) || !getPannaType(close)) {
            return {
                valid: false,
                message: 'Full Sangam needs a valid Open Panna and Close Panna (e.g. 128-357).',
            };
        }
        return { valid: true, openPart: open, closePart: close };
    }

    if (isHalfSangamGame(gameName)) {
        const check = parseHalfSangam(open, close);
        if (!check.valid) return check;
        return { valid: true, openPart: check.openPart, closePart: check.closePart };
    }

    return { valid: false, message: 'Invalid sangam game.' };
};

export const resolveBetFieldFromGame = (gameName, session = 'open') => {
    const name = normalizeGameName(gameName);
    const prefix = session === 'close' ? 'close' : 'open';

    if (!name) return null;

    if (name === 'jodi digit' || name === 'jodi' || name.includes('jodi')) {
        return session === 'close' ? 'closejodiDigit' : 'openjodiDigit';
    }

    if (isHalfSangamGame(name)) {
        return 'openHalfSangam';
    }

    if (isFullSangamGame(name)) {
        return 'openFullSangam';
    }

    if (
        name.includes('triple') &&
        (name.includes('pana') || name.includes('panna') || name.includes('patti'))
    ) {
        return `${prefix}TriplePanna`;
    }

    if (
        name === 'double' ||
        (name.includes('double') &&
            (name.includes('pana') || name.includes('panna') || name.includes('patti')))
    ) {
        return `${prefix}DoublePanna`;
    }

    if (
        name.includes('single') &&
        (name.includes('pana') || name.includes('panna') || name.includes('patti'))
    ) {
        return `${prefix}SinglePanna`;
    }

    if (
        name === 'single digit' ||
        name === 'single' ||
        (name.includes('single') && name.includes('digit'))
    ) {
        return `${prefix}Digit`;
    }

    const fieldMap = {
        'single digit': `${prefix}Digit`,
        'single pana': `${prefix}SinglePanna`,
        'single panna': `${prefix}SinglePanna`,
        'single patti': `${prefix}SinglePanna`,
        'double pana': `${prefix}DoublePanna`,
        'double panna': `${prefix}DoublePanna`,
        'double patti': `${prefix}DoublePanna`,
        'triple pana': `${prefix}TriplePanna`,
        'triple panna': `${prefix}TriplePanna`,
        'triple patti': `${prefix}TriplePanna`,
        'half sangam': 'openHalfSangam',
        'full sangam': 'openFullSangam',
    };

    return fieldMap[name] || null;
};

const BET_FIELDS = [
    'openDigit',
    'closeDigit',
    'openjodiDigit',
    'closejodiDigit',
    'openSinglePanna',
    'closeSinglePanna',
    'openDoublePanna',
    'closeDoublePanna',
    'openTriplePanna',
    'closeTriplePanna',
    'openHalfSangam',
    'closeHalfSangam',
    'openFullSangam',
    'closeFullSangam',
];

/** True when a bet only fills the field(s) of its own game and session (no open number on a close bet). */
export const betFieldsMatchSession = (gameName, session, fields) => {
    const field = resolveBetFieldFromGame(gameName, session);
    const allowed = isSangamGame(gameName) ? [field, field.replace('open', 'close')] : [field];
    return Object.keys(fields).every((key) => allowed.includes(key));
};

export const pickBetFieldsFromBody = (body) => {
    const picked = {};
    if (!body || typeof body !== 'object') return picked;

    for (const field of BET_FIELDS) {
        if (body[field] !== undefined && body[field] !== null && body[field] !== '') {
            picked[field] = String(body[field]);
        }
    }

    if (body.number !== undefined && body.number !== null && body.number !== '') {
        picked.number = String(body.number);
    }
    if (body.betNumber !== undefined && body.betNumber !== null && body.betNumber !== '') {
        picked.betNumber = String(body.betNumber);
    }
    if (body.session === 'open' || body.session === 'close') {
        picked.session = body.session;
    }

    return picked;
};

export const extractBetFields = (body, game) => {
    const result = {};

    for (const field of BET_FIELDS) {
        if (body[field] !== undefined && body[field] !== null && body[field] !== '') {
            result[field] = String(body[field]);
        }
    }

    const numberValue = body.betNumber || body.number;
    if (numberValue && game?.name) {
        if (isHalfSangamGame(game.name)) {
            if (!result.openHalfSangam || !result.closeHalfSangam) {
                const parsed = parseSangamNumber(numberValue);
                const check = parsed
                    ? validateSangamBet(game.name, parsed.openPart, parsed.closePart)
                    : { valid: false };
                if (check.valid) {
                    result.openHalfSangam = check.openPart;
                    result.closeHalfSangam = check.closePart;
                }
            }
        } else if (isFullSangamGame(game.name)) {
            if (!result.openFullSangam || !result.closeFullSangam) {
                const parsed = parseSangamNumber(numberValue);
                const check = parsed
                    ? validateSangamBet(game.name, parsed.openPart, parsed.closePart)
                    : { valid: false };
                if (check.valid) {
                    result.openFullSangam = check.openPart;
                    result.closeFullSangam = check.closePart;
                }
            }
        } else {
            const session = body.session === 'close' ? 'close' : 'open';
            const field = resolveBetFieldFromGame(game.name, session);
            if (field && !result[field]) {
                result[field] = String(numberValue);
            }
        }
    }

    const found = Object.keys(result).length > 0;
    return { fields: result, found };
};

export { BET_FIELDS };

const isSinglePannaGame = (gameName) => {
    const name = normalizeGameName(gameName);
    return (
        name.includes('single') &&
        (name.includes('pana') || name.includes('panna') || name.includes('patti'))
    );
};

const isDoublePannaGame = (gameName) => {
    const name = normalizeGameName(gameName);
    if (name.includes('jodi') || name.includes('triple')) return false;
    return (
        name === 'double' ||
        (name.includes('double') &&
            (name.includes('pana') || name.includes('panna') || name.includes('patti')))
    );
};

const isTriplePannaGame = (gameName) => {
    const name = normalizeGameName(gameName);
    return (
        name.includes('triple') &&
        (name.includes('pana') || name.includes('panna') || name.includes('patti'))
    );
};

export const isJodiGame = (gameName) => normalizeGameName(gameName).includes('jodi');

export const isSingleDigitGame = (gameName) => {
    const name = normalizeGameName(gameName);
    if (isJodiGame(name) || name.includes('sangam')) return false;
    if (name.includes('pana') || name.includes('panna') || name.includes('patti')) return false;
    return name.includes('single');
};

/**
 * Games each market group offers — exactly the rows on that group's admin Game Rates page.
 * Gali/Disawar declares only a jodi; Starline declares one panna per draw (open only).
 */
const GROUP_GAMES = {
    disawar: { label: 'Jodi and Single Digit', checks: [isJodiGame, isSingleDigitGame] },
    starline: {
        label: 'Single Digit, Single Panna, Double Panna and Triple Panna',
        checks: [isSingleDigitGame, isSinglePannaGame, isDoublePannaGame, isTriplePannaGame],
    },
};

export const isGameAllowedForMarket = (market, gameName) => {
    const allowed = GROUP_GAMES[getMarketRateGroup(market)];
    return !allowed || allowed.checks.some((check) => check(gameName));
};

export const getAllowedGamesLabel = (market) => GROUP_GAMES[getMarketRateGroup(market)]?.label || 'all games';

export const validateBetNumberForGame = (gameName, number) => {
    const value = String(number ?? '').trim();

    if (isHalfSangamGame(gameName) || isFullSangamGame(gameName)) {
        const parsed = parseSangamNumber(value);
        if (!parsed) {
            return {
                valid: false,
                message: isHalfSangamGame(gameName)
                    ? 'Enter Half Sangam as Open-Close (e.g. 128-5 or 1-357).'
                    : 'Enter Full Sangam as Open-Close (e.g. 128-357).',
            };
        }
        return validateSangamBet(gameName, parsed.openPart, parsed.closePart);
    }

    if (isJodiGame(gameName)) {
        if (!/^\d{2}$/.test(value)) {
            return { valid: false, message: 'Jodi must be 2 digits (00–99).' };
        }
        return { valid: true };
    }

    if (isSinglePannaGame(gameName)) {
        if (getPannaType(value) !== 'SP') {
            return {
                valid: false,
                message: 'Single Panna must have 3 different digits in panna order (e.g. 123, 128, 347, 579).',
            };
        }
        return { valid: true };
    }

    if (isDoublePannaGame(gameName)) {
        if (getPannaType(value) !== 'DP') {
            return {
                valid: false,
                message: 'Double Panna must have one digit twice, in panna order (e.g. 112, 225, 550, 778).',
            };
        }
        return { valid: true };
    }

    if (isTriplePannaGame(gameName)) {
        if (getPannaType(value) !== 'TP') {
            return {
                valid: false,
                message: 'Triple Panna must have all 3 digits same (e.g. 000, 111, 777, 999).',
            };
        }
        return { valid: true };
    }

    if (isSingleDigitGame(gameName)) {
        if (!/^\d$/.test(value)) {
            return { valid: false, message: 'Single Ank must be one digit (0–9).' };
        }
        return { valid: true };
    }

    return { valid: true };
};
