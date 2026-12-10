import Config from 'react-native-config';

const normalizeUrl = (url, { trailingSlash = true } = {}) => {
    if (!url) return '';
    const trimmed = String(url).trim();
    if (!trailingSlash) return trimmed.replace(/\/+$/, '');
    return trimmed.endsWith('/') ? trimmed : `${trimmed}/`;
};

const useLocalApi = Config.USE_LOCAL_API === 'true';

export const ENV = {
    API_URL: normalizeUrl(Config.API_URL || 'https://kalyanapi.adexpert.online/api/v1/'),
    IMAGE_URL: normalizeUrl(Config.IMAGE_URL || 'https://rebucabs.in-maa-1.linodeobjects.com/kalyanboss/'),
    APP_NAME: Config.APP_NAME || 'KalyanBoss',
    APP_PACKAGE_ID: Config.APP_PACKAGE_ID || 'com.kalyanboss',
    APP_MODE: Config.APP_MODE || 'PRODUCTION',
    USE_LOCAL_API: useLocalApi,
    GOOGLE_WEB_CLIENT_ID: Config.GOOGLE_WEB_CLIENT_ID || '',
    TRUSTOPE_BASE_URL: normalizeUrl(Config.TRUSTOPE_BASE_URL || 'https://trustope.com/api', { trailingSlash: false }),
    TRUSTOPE_USER_TOKEN: Config.TRUSTOPE_USER_TOKEN || '',
    ENABLE_LOGS: Config.ENABLE_LOGS !== 'false',
};

export const getApiBaseUrl = () => ENV.API_URL;

export const getSocketBaseUrl = () =>
    getApiBaseUrl().replace(/\/api\/v1\/?$/, '');

/** True when dev build hits local/LAN API (no strict internet check). */
export const isLocalApiUrl = (url = getApiBaseUrl()) => {
    if (!__DEV__) return false;
    const value = String(url);
    return (
        value.includes('127.0.0.1') ||
        value.includes('localhost') ||
        value.includes('10.0.2.2') ||
        /192\.168\.\d+\.\d+/.test(value)
    );
};

const STORAGE_FOLDER_PREFIX = 'kalyanboss/';

/**
 * Strips duplicate folder prefix when base URL already includes it.
 * DB keys are stored as "kalyanboss/{filename}" while IMAGE_URL ends with "kalyanboss/".
 */
const normalizeStorageKey = (path, baseUrl) => {
    let cleaned = String(path).replace(/^\/+/, '');
    if (baseUrl.includes(STORAGE_FOLDER_PREFIX) && cleaned.startsWith(STORAGE_FOLDER_PREFIX)) {
        cleaned = cleaned.slice(STORAGE_FOLDER_PREFIX.length);
    }
    return cleaned;
};

export const getImageUrl = (path = '') => {
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;

    const cleaned = normalizeStorageKey(path, ENV.IMAGE_URL);
    return encodeURI(`${ENV.IMAGE_URL}${cleaned}`);
};
