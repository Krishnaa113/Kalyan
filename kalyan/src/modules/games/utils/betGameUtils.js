const normalizeGameName = (name) =>
    (name || '').toLowerCase().trim().replace(/\s+/g, ' ');

export const resolveBetFieldKey = (gameName, isOpen = true) => {
    const name = normalizeGameName(gameName);
    const prefix = isOpen ? 'open' : 'close';

    if (!name) return null;

    if (name === 'jodi digit' || name === 'jodi' || name.includes('jodi')) {
        return isOpen ? 'openjodiDigit' : 'closejodiDigit';
    }

    if (name.includes('half') && name.includes('sangam')) {
        return 'openHalfSangam';
    }

    if (name.includes('full') && name.includes('sangam')) {
        return `${prefix}FullSangam`;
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
        'full sangam': `${prefix}FullSangam`,
    };

    return fieldMap[name] || null;
};

export const isJodiGame = (gameName) => {
    const name = normalizeGameName(gameName);
    return name === 'jodi digit' || name === 'jodi' || name.includes('jodi');
};

export const isSingleDigitGame = (gameName) => {
    const name = normalizeGameName(gameName);
    if (isJodiGame(name)) return false;
    if (name.includes('pana') || name.includes('panna') || name.includes('patti')) return false;
    if (name.includes('sangam')) return false;
    return name === 'single' || name === 'single digit' || name.includes('single');
};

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

/**
 * Panna = 3 digits in ascending order with 0 counted as the highest digit (128, 190, 550, 000).
 * SP: all different (120) · DP: one digit twice (90) · TP: all same (10). Same rule as the backend.
 */
const digitOrder = (d) => (d === '0' ? 10 : Number(d));

export const getPannaType = (value) => {
    const s = String(value ?? '');
    if (!/^\d{3}$/.test(s)) return null;
    if (digitOrder(s[0]) > digitOrder(s[1]) || digitOrder(s[1]) > digitOrder(s[2])) return null;
    const unique = new Set(s).size;
    return unique === 3 ? 'SP' : unique === 2 ? 'DP' : 'TP';
};

export const isValidPanna = (value) => getPannaType(value) !== null;
export const isValidAnk = (value) => /^\d$/.test(String(value ?? ''));
export const isValidSinglePanna = (value) => getPannaType(value) === 'SP';
export const isValidDoublePanna = (value) => getPannaType(value) === 'DP';
export const isValidTriplePanna = (value) => getPannaType(value) === 'TP';

// Listed in panna order: 1 2 3 … 9 0 (so 127 … 190 … 900 … 000).
const pannaSortKey = (p) => digitOrder(p[0]) * 121 + digitOrder(p[1]) * 11 + digitOrder(p[2]);
const ALL_PANNAS = Array.from({ length: 1000 }, (_, i) => String(i).padStart(3, '0'))
    .filter(isValidPanna)
    .sort((a, b) => pannaSortKey(a) - pannaSortKey(b));

export const getAllPannaNumbers = () => ALL_PANNAS;
export const getSinglePannaNumbers = () => ALL_PANNAS.filter(isValidSinglePanna);
export const getDoublePannaNumbers = () => ALL_PANNAS.filter(isValidDoublePanna);
export const getTriplePannaNumbers = () => ALL_PANNAS.filter(isValidTriplePanna);
export const getAnkNumbers = () => Array.from({ length: 10 }, (_, i) => String(i));

export const isPannaOrSangamGame = (gameName) => {
    const name = normalizeGameName(gameName);
    if (name.includes('sangam')) return false;
    return (
        name.includes('pana') ||
        name.includes('panna') ||
        name.includes('patti')
    );
};

export const isSinglePannaGame = (gameName) => {
    const name = normalizeGameName(gameName);
    return (
        name.includes('single') &&
        (name.includes('pana') || name.includes('panna') || name.includes('patti'))
    );
};

export const isDoublePannaGame = (gameName) => {
    const name = normalizeGameName(gameName);
    if (isJodiGame(name) || name.includes('triple')) return false;
    return (
        name === 'double' ||
        (name.includes('double') &&
            (name.includes('pana') || name.includes('panna') || name.includes('patti')))
    );
};

export const isTriplePannaGame = (gameName) => {
    const name = normalizeGameName(gameName);
    return (
        name.includes('triple') &&
        (name.includes('pana') || name.includes('panna') || name.includes('patti'))
    );
};

export const getPannaNumbersForGame = (gameName) => {
    if (isSinglePannaGame(gameName)) return getSinglePannaNumbers();
    if (isDoublePannaGame(gameName)) return getDoublePannaNumbers();
    if (isTriplePannaGame(gameName)) return getTriplePannaNumbers();
    if (isPannaOrSangamGame(gameName)) return getAllPannaNumbers();
    return [];
};

export const formatSangamNumber = (openPart, closePart) =>
    `${String(openPart)}-${String(closePart)}`;

export const parseSangamNumber = (value) => {
    const s = String(value ?? '').trim();
    if (!s.includes('-')) return null;
    const [partA, partB] = s.split('-').map((p) => p.trim().replace(/\D/g, ''));
    if (!partA || !partB) return null;
    return { openPart: partA, closePart: partB };
};

/**
 * Half Sangam: Open Panna + Close Ank (128-5) or Open Ank + Close Panna (1-357).
 * Full Sangam: Open Panna + Close Panna (128-357).
 */
export const validateSangamBet = (gameName, openPart, closePart) => {
    const open = String(openPart ?? '').replace(/\D/g, '');
    const close = String(closePart ?? '').replace(/\D/g, '');

    if (isFullSangamGame(gameName)) {
        if (!isValidPanna(open) || !isValidPanna(close)) {
            return {
                valid: false,
                message: 'Full Sangam needs a valid Open Panna and Close Panna (e.g. 128-357).',
            };
        }
        return { valid: true, openPart: open, closePart: close };
    }

    if (isHalfSangamGame(gameName)) {
        const pannaAnk = isValidPanna(open) && isValidAnk(close);
        const ankPanna = isValidAnk(open) && isValidPanna(close);
        if (!pannaAnk && !ankPanna) {
            return {
                valid: false,
                message: 'Half Sangam needs Open Panna + Close Ank (e.g. 128-5) or Open Ank + Close Panna (e.g. 1-357).',
            };
        }
        return { valid: true, openPart: open, closePart: close };
    }

    return { valid: false, message: 'Invalid sangam game.' };
};

export const buildSangamBetPayload = (gameName, openPart, closePart) => {
    const check = validateSangamBet(gameName, openPart, closePart);
    if (!check.valid) return check;

    const prefix = isHalfSangamGame(gameName) ? 'HalfSangam' : 'FullSangam';
    return {
        valid: true,
        number: formatSangamNumber(check.openPart, check.closePart),
        [`open${prefix}`]: check.openPart,
        [`close${prefix}`]: check.closePart,
    };
};

export const validateBetNumberForGame = (gameName, number) => {
    const name = normalizeGameName(gameName);
    const value = String(number ?? '');

    if (isSingleDigitGame(name)) {
        if (!/^\d$/.test(value)) {
            return { valid: false, message: 'Single Ank must be one digit (0–9).' };
        }
        return { valid: true };
    }

    if (isJodiGame(name)) {
        if (!/^\d{2}$/.test(value)) {
            return { valid: false, message: 'Jodi must be 2 digits (00–99).' };
        }
        return { valid: true };
    }

    if (isSinglePannaGame(name)) {
        if (!isValidSinglePanna(value)) {
            return {
                valid: false,
                message: 'Single Panna must have 3 different digits in panna order (e.g. 123, 128, 347, 579).',
            };
        }
        return { valid: true };
    }

    if (isDoublePannaGame(name)) {
        if (!isValidDoublePanna(value)) {
            return {
                valid: false,
                message: 'Double Panna must have one digit twice, in panna order (e.g. 112, 225, 550, 778).',
            };
        }
        return { valid: true };
    }

    if (isTriplePannaGame(name)) {
        if (!isValidTriplePanna(value)) {
            return {
                valid: false,
                message: 'Triple Panna must have all 3 digits same (e.g. 000, 111, 777, 999).',
            };
        }
        return { valid: true };
    }

    if (isSangamGame(name)) {
        const parsed = parseSangamNumber(value);
        if (!parsed) {
            return {
                valid: false,
                message: isHalfSangamGame(name)
                    ? 'Enter Half Sangam as Open-Close (e.g. 128-5 or 1-357).'
                    : 'Enter Full Sangam as Open-Close (e.g. 128-357).',
            };
        }
        return validateSangamBet(name, parsed.openPart, parsed.closePart);
    }

    return { valid: true };
};

/** 'main' | 'starline' | 'disawar' — same grouping as the admin Game Rates pages. */
export const getMarketGroup = (market) => {
    const group = String(market?.display_group || market?.displayGroup || '').toLowerCase();
    if (market?.is_starline === 1 || market?.isStarline === true || group === 'starline') return 'starline';
    if (group === 'disawar') return 'disawar';
    return 'main';
};

// Each group offers exactly the games on its admin Game Rates page (backend enforces the same).
const GROUP_GAMES = {
    disawar: [isJodiGame, isSingleDigitGame],
    starline: [isSingleDigitGame, isSinglePannaGame, isDoublePannaGame, isTriplePannaGame],
};

export const isGameAllowedForMarket = (market, gameName) => {
    const checks = GROUP_GAMES[getMarketGroup(market)];
    return !checks || checks.some((check) => check(gameName));
};
