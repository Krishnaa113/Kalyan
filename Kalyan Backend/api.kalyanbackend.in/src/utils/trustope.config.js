/** Shared Trustope / matka-api configuration and market name mapping. */

export const TRUSTOPE_NAME_MAP = {
    'main bazzar': 'MAIN BAZAR',
    'main bazar': 'MAIN BAZAR',
    'ghaziyabad': 'GHAZIABAD',
    'ghaziabad': 'GHAZIABAD',
    'gaziabad': 'GHAZIABAD',
    'kalyan': 'KALYAN',
    'galli': 'GALI',
    'disawar': 'DISAWER',
    'gwalior main': 'GWALIOR',
    'delhi bazzar': 'DELHI BAZAR',
    'delhi bazar': 'DELHI BAZAR',
    'karnatka night': 'KARNATKA NIGHT',
    'karnataka night': 'KARNATKA NIGHT',
    'shree ganesh': 'SHRI GANESH',
    'shri ganesh': 'SHRI GANESH',
    'haryana aro': 'HARYANA ARO',
    'time bazzar': 'TIME BAZAR',
    'time bazar': 'TIME BAZAR',
};

export const getTrustopeConfig = () => ({
    apiKey: process.env.TRUSTOPE_API_KEY || process.env.MATKA_API_KEY || process.env.MATKA_API_TOKEN || '',
    resultsUrl: process.env.TRUSTOPE_API_URL || 'https://result.trustope.com/api/results',
    mappingUrl:
        process.env.TRUSTOPE_MAPPING_API_URL
        || process.env.MATKA_API_URL
        || 'https://matka-api.com/api/v1/mapping-list',
    // Payment Gateway Config
    baseUrl: process.env.TRUSTOPE_BASE_URL || 'https://trustope.com/api',
    userToken: process.env.TRUSTOPE_USER_TOKEN || '',
});

export const normalizeMarketName = (name) => (name || '').toLowerCase().trim().replace(/\s+/g, ' ');

export const getTrustopeMarketName = (dbMarketName) => {
    const key = normalizeMarketName(dbMarketName);
    if (TRUSTOPE_NAME_MAP[key]) return TRUSTOPE_NAME_MAP[key];
    return (dbMarketName || '').trim().toUpperCase();
};

/** Match Trustope / matka-api market_name to our allowed DB market key. */
export const API_TO_DB_ALIASES = {
    disawer: 'disawar',
    'disawar mix': 'disawar',
};

export const resolveDbMarketKey = (apiMarketName) => {
    const incoming = normalizeMarketName(apiMarketName);
    if (!incoming) return null;

    if (API_TO_DB_ALIASES[incoming]) return API_TO_DB_ALIASES[incoming];

    for (const [dbKey, trustopeName] of Object.entries(TRUSTOPE_NAME_MAP)) {
        if (normalizeMarketName(trustopeName) === incoming) return dbKey;
    }
    return incoming;
};

/** DB weekday flag: 1 = open, 0 = closed. */
export const normalizeDayFlag = (value, defaultOpen = true) => {
    if (value === undefined || value === null || value === '') {
        return defaultOpen ? 1 : 0;
    }
    const num = Number(value);
    if (num === 1) return 1;
    if (num === 0) return 0;
    return defaultOpen ? 1 : 0;
};

export const buildDefaultDayConfiguration = () => ({
    monday: 1,
    tuesday: 1,
    wednesday: 1,
    thursday: 1,
    friday: 1,
    saturday: 1,
    sunday: 1,
});
