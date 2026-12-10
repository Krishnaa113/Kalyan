// Trustope Market 1 — matka markets (Home screen, API pull)
export const MARKET1_NAMES = [
    'karnataka day',
    'milan morning',
    'madhur morning',
    'sridevi',
    'time bazzar',
    'madhur day',
    'milan day',
    'rajdhani day',
    'supreme day',
    'kalyan',
    'karnatka night',
    'sridevi night',
    'madhur night',
    'supreme night',
    'milan night',
    'rajdhani night',
    'main bazzar',
];

// Not shown on Home or Disawar screens (may still exist in DB)
export const HIDDEN_APP_MARKETS = ['haryana aro', 'gwalior main'];

/** @deprecated use HIDDEN_APP_MARKETS */
export const HOME_EXCLUDED_MARKETS = HIDDEN_APP_MARKETS;

// Trustope Market 2 — satta markets (Disawar screen, webhook)
export const MARKET2_NAMES = [
    'delhi bazzar',
    'shri ganesh',
    'faridabad',
    'ghaziyabad',
    'galli',
    'disawar',
];

// Default schedule for auto-created Market 2 (Disawar / satta) markets
export const MARKET2_DEFAULTS = {
    'disawar': { open: '05:00:00', close: '05:15:00' },
    'faridabad': { open: '18:00:00', close: '18:15:00' },
    'ghaziyabad': { open: '21:00:00', close: '21:15:00' },
    'galli': { open: '23:00:00', close: '23:15:00' },
    'delhi bazzar': { open: '15:00:00', close: '15:15:00' },
    'shri ganesh': { open: '16:30:00', close: '16:45:00' },
};

export const ALL_ALLOWED_MARKETS = [...MARKET1_NAMES, ...MARKET2_NAMES];

export const getMarketDefaults = (name) => {
    const key = (name || '').trim().toLowerCase();
    return ALL_MARKET_DEFAULTS[key] || null;
};

export const getDisplayGroupForName = (name) => {
    const key = (name || '').trim().toLowerCase();
    if (HIDDEN_APP_MARKETS.includes(key)) return 'hidden';
    if (MARKET2_NAMES.includes(key)) return 'disawar';
    if (MARKET1_NAMES.includes(key)) return 'home';
    return 'home';
};

/** Single source for a market's group: app lists, allowed games and payout rates all use this. */
export const resolveMarketDisplayGroup = (market) => {
    if (market?.isStarline) return 'starline';
    if (market?.displayGroup) return market.displayGroup;
    return getDisplayGroupForName(market?.name);
};

export const isHiddenAppMarket = (name) =>
    HIDDEN_APP_MARKETS.includes((name || '').trim().toLowerCase());

export const isHomeExcludedMarket = isHiddenAppMarket;

/** Trustope dashboard: parent_market "Market 1" → Home, "Market 2" → Disawar */
export const resolveDisplayGroupFromParent = (parentMarket, marketKey = '') => {
    const parent = (parentMarket || '').toLowerCase();
    if (parent.includes('market 2') || parent.includes('disawar') || parent.includes('gali')) {
        return 'disawar';
    }
    if (parent.includes('starline')) return 'starline';
    if (parent.includes('market 1')) return 'home';
    return getDisplayGroupForName(marketKey);
};

// Default schedule for auto-created Market 1 markets
export const MARKET1_DEFAULTS = {
    'karnataka day': { open: '10:00:00', close: '11:00:00' },
    'milan morning': { open: '10:05:00', close: '11:05:00' },
    'madhur morning': { open: '10:30:00', close: '11:30:00' },
    'sridevi': { open: '11:00:00', close: '12:00:00' },
    'time bazzar': { open: '13:00:00', close: '14:00:00' },
    'madhur day': { open: '13:30:00', close: '14:30:00' },
    'milan day': { open: '14:00:00', close: '15:00:00' },
    'rajdhani day': { open: '15:00:00', close: '16:00:00' },
    'supreme day': { open: '15:30:00', close: '16:30:00' },
    'kalyan': { open: '16:00:00', close: '18:00:00' },
    'karnatka night': { open: '19:00:00', close: '20:00:00' },
    'sridevi night': { open: '19:30:00', close: '20:30:00' },
    'madhur night': { open: '20:00:00', close: '21:00:00' },
    'supreme night': { open: '20:30:00', close: '21:30:00' },
    'milan night': { open: '21:00:00', close: '22:00:00' },
    'rajdhani night': { open: '21:30:00', close: '22:30:00' },
    'main bazzar': { open: '22:00:00', close: '23:00:00' },
};

export const ALL_MARKET_DEFAULTS = { ...MARKET1_DEFAULTS, ...MARKET2_DEFAULTS };
