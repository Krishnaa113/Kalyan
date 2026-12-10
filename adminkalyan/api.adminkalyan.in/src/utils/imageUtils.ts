import { IMAGE_BASE_URL } from './config';

const LEGACY_STORAGE_PREFIXES = ['goldenmkt/', 'mahamatka/', 'GoldenMKT/', 'kalyanboss/'];

/**
 * Builds a public image URL from a stored object key.
 * Strips folder prefix when IMAGE_BASE_URL already includes kalyanboss/.
 */
export function resolveImageUrl(imagePath?: string | null): string {
    if (!imagePath) return '';

    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
        return imagePath;
    }

    let cleaned = imagePath.replace(/^\/+/, '');
    for (const prefix of LEGACY_STORAGE_PREFIXES) {
        if (cleaned.startsWith(prefix) && IMAGE_BASE_URL.includes('kalyanboss/')) {
            cleaned = cleaned.slice(prefix.length);
            break;
        }
    }

    return encodeURI(`${IMAGE_BASE_URL}${cleaned}`);
}
