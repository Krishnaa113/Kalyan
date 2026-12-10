import { getMarketDefaults } from '../constants/marketGroups.js';
import { buildTimeString, extractTimePart } from './marketTime.helper.js';
import { normalizeDayFlag, buildDefaultDayConfiguration } from './trustope.config.js';

/**
 * Resolve open/close result declare times for a market.
 * Priority: Trustope mapping row → built-in defaults → fallback.
 */
export const resolveMarketSchedule = (marketKey, trustopeRow = null, fallback = { open: '10:00:00', close: '12:00:00' }) => {
    const defaults = getMarketDefaults(marketKey);
    const openRaw = trustopeRow?.open_time || trustopeRow?.openTime;
    const closeRaw = trustopeRow?.close_time || trustopeRow?.closeTime;
    const openPart = extractTimePart(openRaw);
    const closePart = extractTimePart(closeRaw);

    const open = openPart || defaults?.open || fallback.open;
    const close = closePart || defaults?.close || fallback.close;

    const dayConfiguration = trustopeRow
        ? {
            monday: normalizeDayFlag(trustopeRow.monday),
            tuesday: normalizeDayFlag(trustopeRow.tuesday),
            wednesday: normalizeDayFlag(trustopeRow.wednesday),
            thursday: normalizeDayFlag(trustopeRow.thursday),
            friday: normalizeDayFlag(trustopeRow.friday),
            saturday: normalizeDayFlag(trustopeRow.saturday),
            sunday: normalizeDayFlag(trustopeRow.sunday),
        }
        : buildDefaultDayConfiguration();

    return {
        openTime: buildTimeString(open),
        closeTime: buildTimeString(close),
        dayConfiguration,
        openPart,
        closePart,
        fromDefaults: !openPart && !closePart && !!defaults,
        fromApi: !!(openPart && closePart),
    };
};
