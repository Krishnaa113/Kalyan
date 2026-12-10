import { ENV } from '../config/env';

export const APP_PACKAGE_ID = ENV.APP_PACKAGE_ID;
export const PLAY_STORE_URL = `https://play.google.com/store/apps/details?id=${APP_PACKAGE_ID}`;
