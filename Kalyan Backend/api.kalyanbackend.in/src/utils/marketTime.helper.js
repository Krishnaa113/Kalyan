/** Extract HH:mm:ss from stored market time (YYYY-MM-DD HH:mm:ss or HH:mm:ss). */
export const extractTimePart = (value) => {
    if (!value) return null;
    const str = String(value).trim();
    if (str.includes(' ')) {
        const part = str.split(' ')[1];
        if (!part) return null;
        return part.length === 5 ? `${part}:00` : part.substring(0, 8);
    }
    if (/^\d{1,2}:\d{2}/.test(str)) {
        return str.length === 5 ? `${str}:00` : str.substring(0, 8);
    }
    return null;
};

export const buildTimeString = (timeHHMMSS) => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const normalized = timeHHMMSS.length === 5 ? `${timeHHMMSS}:00` : timeHHMMSS;
    return `${yyyy}-${mm}-${dd} ${normalized}`;
};

export const timeToMinutes = (timeValue) => {
    const timePart = extractTimePart(timeValue);
    if (!timePart) return null;
    const [hours, minutes] = timePart.split(':').map((part) => parseInt(part, 10));
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
    return hours * 60 + minutes;
};

export const isWithinTimeWindow = (currentMinutes, openMinutes, closeMinutes) => {
    if (currentMinutes === null || openMinutes === null || closeMinutes === null) return false;

    if (closeMinutes < openMinutes) {
        return currentMinutes >= openMinutes || currentMinutes < closeMinutes;
    }
    return currentMinutes >= openMinutes && currentMinutes < closeMinutes;
};

/** DB dayConfiguration: 1 = open, 0 = closed for that weekday. */
export const isScheduledOpenOnDay = (market, dayName) => {
    const config = market?.dayConfiguration;
    if (!config || config[dayName] === undefined) return true;
    return config[dayName] === 1;
};

/** API output: 0 = open, 1 = closed (inverted from DB). */
export const buildInvertedDayConfig = (market) => {
    const dayConfig = {};
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    days.forEach((day) => {
        const isOpen = market?.dayConfiguration?.[day] !== undefined ? market.dayConfiguration[day] : 1;
        dayConfig[day] = isOpen ? 0 : 1;
    });
    return dayConfig;
};

export const getMarketTimePartsFromMarket = (market) => ({
    openTimeStr: extractTimePart(market.openTime),
    closeTimeStr: extractTimePart(market.closeTime),
});

/** Detect auto-created placeholder schedule (10:00 AM – 12:00 PM). */
export const isPlaceholderMarketSchedule = (market) => {
    const openMinutes = timeToMinutes(market?.openTime);
    const closeMinutes = timeToMinutes(market?.closeTime);
    return openMinutes === 600 && closeMinutes === 720;
};

/**
 * Single source of truth: market accepts bets right now (IST).
 * Checks active status, manual close flag, weekday schedule, and open–close window.
 */
export const computeMarketOpenNow = (market, { currentTimeStr, currentDay }) => {
    if (!market?.status || market?.isClosed) return false;
    if (!isScheduledOpenOnDay(market, currentDay)) return false;

    const openMinutes = timeToMinutes(market.openTime);
    const closeMinutes = timeToMinutes(market.closeTime);
    if (openMinutes === null || closeMinutes === null) return false;

    const currentParts = (currentTimeStr || '').split(':');
    const currentMinutes = parseInt(currentParts[0], 10) * 60 + parseInt(currentParts[1], 10);
    if (Number.isNaN(currentMinutes)) return false;

    return isWithinTimeWindow(currentMinutes, openMinutes, closeMinutes);
};
