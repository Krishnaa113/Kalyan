/**
 * Date & Time Utility Service
 * ------------------------------------------------
 * Centralized helpers for handling date operations
 * across the app (UI display, filters, expiry, logic).
 *
 * Supported input:
 * - Date object
 * - ISO string
 * - Timestamp (number)
 *
 * All formatters return STRING or NULL
 * All logic helpers return BOOLEAN or NUMBER
 */

/* ------------------ FORMATTERS ------------------ */

/**
 * Formats a date → `18 Dec 2025`
 * Used for invoices, reports, history screens
 */
const dateFormate = (date) => {
    if (!date) return null;
    return new Date(date).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

/**
 * Formats time → `09:45 AM`
 * Used in chats, logs, activity timelines
 */
const timeFormate = (date) => {
    if (!date) return null;
    return new Date(date).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
};

/**
 * Smart formatter:
 * Today → `10:30 AM`
 * Other day → `18 Dec 2025`
 * Used in notifications & recent lists
 */
const dateOrTimeFormat = (date) => {
    if (!date) return null;

    const value = new Date(date);
    const now = new Date();

    const isToday =
        value.getDate() === now.getDate() &&
        value.getMonth() === now.getMonth() &&
        value.getFullYear() === now.getFullYear();

    return isToday
        ? timeFormate(value)
        : dateFormate(value);
};

/**
 * Full date + time → `18 Dec 2025, 09:45 AM`
 * Used in order detail screens
 */
const dateTimeFormat = (date) => {
    if (!date) return null;
    return `${dateFormate(date)}, ${timeFormate(date)}`;
};

/* ------------------ RELATIVE TIME ------------------ */

/**
 * Returns relative time:
 * `Just now`, `5 min ago`, `2 hours ago`, `Yesterday`
 *
 * Used in chats, notifications, logs
 */
const timeAgo = (date) => {
    if (!date) return null;

    const seconds = Math.floor((Date.now() - new Date(date)) / 1000);

    if (seconds < 60) return 'Just now';

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min ago`;

    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;

    const days = Math.floor(hours / 24);
    if (days === 1) return 'Yesterday';

    return `${days} days ago`;
};

/* ------------------ DATE CHECKS ------------------ */

/**
 * Checks if date is today
 * Used for UI conditions & filters
 */
const isToday = (date) => {
    if (!date) return false;

    const d = new Date(date);
    const now = new Date();

    return (
        d.getDate() === now.getDate() &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
    );
};

/**
 * Checks if date is in the past
 * Used for expiry & validation
 */
const isPastDate = (date) => {
    if (!date) return false;
    return new Date(date) < new Date();
};

/**
 * Checks if date is in the future
 * Used for scheduling & reminders
 */
const isFutureDate = (date) => {
    if (!date) return false;
    return new Date(date) > new Date();
};

/* ------------------ RANGE & DIFFERENCE ------------------ */

/**
 * Returns difference in days between two dates
 * Used in subscription & billing logic
 */
const daysBetween = (startDate, endDate) => {
    if (!startDate || !endDate) return 0;

    const start = new Date(startDate);
    const end = new Date(endDate);

    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Extracts HH:mm:ss from API market time fields.
 * Supports "YYYY-MM-DD HH:mm:ss", "HH:mm:ss", or "HH:mm".
 */
const extractMarketTimePart = (value) => {
    if (!value) return null;
    const str = String(value).trim();
    if (str.includes(' ')) {
        const timePart = str.split(' ')[1];
        if (!timePart) return null;
        return timePart.length === 5 ? `${timePart}:00` : timePart.substring(0, 8);
    }
    if (/^\d{1,2}:\d{2}/.test(str)) {
        return str.length === 5 ? `${str}:00` : str.substring(0, 8);
    }
    return null;
};

/**
 * Minutes since midnight from a market time value (IST, no timezone shift).
 */
const marketTimeToMinutes = (value) => {
    const timePart = extractMarketTimePart(value);
    if (!timePart) return null;
    const [hours, minutes] = timePart.split(':').map((part) => parseInt(part, 10));
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
    return hours * 60 + minutes;
};

/**
 * Formats market open/close time for display (12-hour, IST string from API).
 */
const formatMarketTime = (value) => {
    const timePart = extractMarketTimePart(value);
    if (!timePart) return '--';
    const [hours, minutes] = timePart.split(':').map((part) => parseInt(part, 10));
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return '--';
    const period = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${String(hour12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
};

/**
 * Open/closed for betting — prefers backend flags (12:00 AM + result-based rules).
 */
const isMarketOpenNow = (market, now = new Date()) => {
    if (market?.is_closed === true) return false;
    if (typeof market?.is_open_now === 'boolean') {
        return market.is_open_now;
    }
    if (typeof market?.open_betting_open === 'boolean' || typeof market?.close_betting_open === 'boolean') {
        return !!(market.open_betting_open || market.close_betting_open || market.jodi_betting_open);
    }

    const openValue = market?.open_time_ist || market?.open_time;
    const closeValue = market?.close_time_ist || market?.close_time;
    return isBetweenDates(now, openValue, closeValue);
};

const isOpenSessionBettingOpen = (market) => {
    if (market?.is_closed === true) return false;
    if (typeof market?.open_betting_open === 'boolean') return market.open_betting_open;
    if (market?.open_result_declared === true) return false;
    return isOpenSessionActive(market);
};

const isCloseSessionBettingOpen = (market) => {
    if (market?.is_closed === true) return false;
    if (typeof market?.close_betting_open === 'boolean') return market.close_betting_open;
    if (market?.close_result_declared === true) return false;
    return true;
};

const isJodiBettingOpen = (market) => {
    if (market?.is_closed === true) return false;
    if (typeof market?.jodi_betting_open === 'boolean') return market.jodi_betting_open;
    if (market?.open_result_declared || market?.jodi_result_declared) return false;
    return isOpenSessionActive(market);
};

/** Labels for market card — separates draw times from betting status */
const getMarketBettingCardInfo = (market) => {
    const bettingOpen = isMarketOpenNow(market);
    const openBet = isOpenSessionBettingOpen(market);
    const closeBet = isCloseSessionBettingOpen(market);
    const jodiBet = isJodiBettingOpen(market);

    const openDeclareTime = formatMarketTime(
        market?.open_result_declare_time_ist || market?.open_time_ist || market?.open_time,
    );
    const closeDeclareTime = formatMarketTime(
        market?.close_result_declare_time_ist || market?.close_time_ist || market?.close_time,
    );
    const openBettingCloses = formatMarketTime(market?.open_betting_closes_at_ist);
    const closeBettingCloses = formatMarketTime(market?.close_betting_closes_at_ist);
    const cutoffMins = market?.betting_cutoff_minutes ?? 0;

    let statusLine = '';
    if (!bettingOpen) {
        if (market?.open_result_declared && market?.close_result_declared) {
            statusLine = 'Results declared — no more bets today';
        } else if (market?.open_betting_before_cutoff === false && !market?.open_result_declared) {
            statusLine = `Open betting closed — result at ${openDeclareTime}`;
        } else if (market?.close_betting_before_cutoff === false && !market?.close_result_declared && market?.open_result_declared) {
            statusLine = `Close betting closed — result at ${closeDeclareTime}`;
        } else {
            statusLine = 'Betting opens daily at 12:00 AM';
        }
    } else if (market?.open_result_declared && closeBet && !openBet) {
        statusLine = 'Open result out · Close betting open';
    } else {
        const sessions = [];
        if (openBet) sessions.push('Open');
        if (closeBet) sessions.push('Close');
        if (jodiBet) sessions.push('Jodi');
        statusLine = sessions.length
            ? `Betting open · ${sessions.join(' · ')}`
            : 'Betting closed for today';
    }

    return {
        bettingOpen,
        badgeLabel: bettingOpen ? 'Betting Open' : 'Betting Closed',
        statusLine,
        openDeclareTime,
        closeDeclareTime,
        openBettingCloses,
        closeBettingCloses,
        cutoffMins,
        openBet,
        closeBet,
        jodiBet,
    };
};

/**
 * Checks if market is still before Open Time (open session active).
 * Used to check if Jodi bets can be placed.
 */
const isOpenSessionActive = (market, now = new Date()) => {
    if (market?.is_closed === true) return false;
    const openValue = market?.open_time_ist || market?.open_time;
    if (!openValue) return true;
    const openMinutes = marketTimeToMinutes(openValue);
    if (openMinutes === null) return true;
    const d = new Date(now);
    const currentMinutes = d.getHours() * 60 + d.getMinutes();
    return currentMinutes < openMinutes;
};


/**
 * Checks if current time is within a given range, ignoring dates.
 * Used for market open/close status logic.
 */
const isBetweenDates = (date, startDate, endDate) => {
    if (!date || !startDate || !endDate) return false;

    const startMinutes = marketTimeToMinutes(startDate);
    const endMinutes = marketTimeToMinutes(endDate);

    if (startMinutes !== null && endMinutes !== null) {
        const d = new Date(date);
        const currentMinutes = d.getHours() * 60 + d.getMinutes();

        if (startMinutes <= endMinutes) {
            return currentMinutes >= startMinutes && currentMinutes < endMinutes;
        }
        return currentMinutes >= startMinutes || currentMinutes < endMinutes;
    }

    const d = new Date(date);
    const start = new Date(startDate);
    const end = new Date(endDate);

    const getTimeValue = (dateObj) =>
        dateObj.getHours() * 3600 + dateObj.getMinutes() * 60 + dateObj.getSeconds();

    const currentTime = getTimeValue(d);
    const startTime = getTimeValue(start);
    const endTime = getTimeValue(end);

    if (startTime <= endTime) {
        return currentTime >= startTime && currentTime <= endTime;
    }
    return currentTime >= startTime || currentTime <= endTime;
};

/* ------------------ DAY HELPERS ------------------ */

/**
 * Returns start of the day (00:00:00)
 * Used for API filters & comparisons
 */
const startOfDay = (date = new Date()) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
};

/**
 * Returns end of the day (23:59:59)
 * Used in range queries
 */
const endOfDay = (date = new Date()) => {
    const d = new Date(date);
    d.setHours(23, 59, 59, 999);
    return d;
};

/**
 * Returns next midnight (tomorrow 00:00)
 * Used in expiry & cron logic
 */
const getNextMidnightISO = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(0, 0, 0, 0);
    return d;
};

/* ------------------ ADD / SUBTRACT ------------------ */

/**
 * Adds days to a date
 * Used in subscription end calculation
 */
const addDays = (date, days) => {
    if (!date || !days) return null;
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    return d;
};

/**
 * Adds months to a date
 * Used in monthly plans
 */
const addMonths = (date, months) => {
    if (!date || !months) return null;
    const d = new Date(date);
    d.setMonth(d.getMonth() + months);
    return d;
};

/**
 * Adds years to a date
 * Used in yearly subscriptions
 */
const addYears = (date, years) => {
    if (!date || !years) return null;
    const d = new Date(date);
    d.setFullYear(d.getFullYear() + years);
    return d;
};

/* ------------------ EXPORT ------------------ */

export {
    // formatters
    dateFormate,
    timeFormate,
    dateTimeFormat,
    dateOrTimeFormat,

    // relative
    timeAgo,

    // checks
    isToday,
    isPastDate,
    isFutureDate,

    // range & difference
    daysBetween,
    isBetweenDates,
    extractMarketTimePart,
    formatMarketTime,
    isMarketOpenNow,
    isOpenSessionActive,
    isOpenSessionBettingOpen,
    isCloseSessionBettingOpen,
    isJodiBettingOpen,
    getMarketBettingCardInfo,

    // day helpers
    startOfDay,
    endOfDay,
    getNextMidnightISO,

    // add helpers
    addDays,
    addMonths,
    addYears,
};