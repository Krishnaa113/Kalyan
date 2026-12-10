const normalizeBaseUrl = (url: string) => url.replace(/\/+$/, "");

export const API_BASE_URL = normalizeBaseUrl(
    process.env.NEXT_PUBLIC_API_BASE_URL || "https://kalyanapi.adexpert.online/api/v1",
);
export const IMAGE_BASE_URL = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "https://rebucabs.in-maa-1.linodeobjects.com/kalyanboss/";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://app.adexpert.online";
