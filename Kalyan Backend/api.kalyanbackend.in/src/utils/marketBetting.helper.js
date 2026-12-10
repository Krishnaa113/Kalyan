import moment from 'moment';
import ResultModel from '../models/result.model.js';
import { isScheduledOpenOnDay, timeToMinutes, extractTimePart } from './marketTime.helper.js';

/** Daily betting starts at 12:00 AM IST */
export const BETTING_DAY_START_MINUTES = 0;

/** Bets stop exactly at the open/close time (0 = no early cutoff) */
export const BETTING_CUTOFF_MINUTES_BEFORE_RESULT = 0;

export const getTodayDateIST = () => moment().utcOffset('+05:30').format('YYYY-MM-DD');

export const currentTimeStrToMinutes = (currentTimeStr) => {
    const parts = (currentTimeStr || '').split(':');
    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return null;
    return hours * 60 + minutes;
};

/** True while current time is still before (declareTime − cutoff minutes). */
export const isBettingAllowedBeforeDeclare = (currentTimeStr, declareTimeValue, cutoffMinutes = BETTING_CUTOFF_MINUTES_BEFORE_RESULT) => {
    const currentMinutes = currentTimeStrToMinutes(currentTimeStr);
    const declareMinutes = timeToMinutes(declareTimeValue);
    if (currentMinutes === null || declareMinutes === null) return true;
    return currentMinutes < declareMinutes - cutoffMinutes;
};

export const formatDeclareTimeLabel = (declareTimeValue) => {
    const timePart = extractTimePart(declareTimeValue);
    if (!timePart) return '--';
    const [hours, minutes] = timePart.split(':').map((part) => parseInt(part, 10));
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return '--';
    const period = hours >= 12 ? 'PM' : 'AM';
    const hour12 = hours % 12 || 12;
    return `${String(hour12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
};

export const bettingClosesAtMinutes = (declareTimeValue, cutoffMinutes = BETTING_CUTOFF_MINUTES_BEFORE_RESULT) => {
    const declareMinutes = timeToMinutes(declareTimeValue);
    if (declareMinutes === null) return null;
    return Math.max(0, declareMinutes - cutoffMinutes);
};

export const minutesToTimeStr = (totalMinutes) => {
    if (totalMinutes === null || totalMinutes === undefined) return null;
    const normalized = ((totalMinutes % (24 * 60)) + (24 * 60)) % (24 * 60);
    const hours = Math.floor(normalized / 60);
    const minutes = normalized % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
};

export const isAfterDailyBettingStart = (currentTimeStr) => {
    const parts = (currentTimeStr || '').split(':');
    const hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10);
    if (Number.isNaN(hours) || Number.isNaN(minutes)) return false;
    return hours * 60 + minutes >= BETTING_DAY_START_MINUTES;
};

export const parseResultMixed = (value) => {
    if (!value) return null;
    if (typeof value === 'object') return value;
    try {
        return JSON.parse(value);
    } catch {
        return null;
    }
};

export const hasOpenResultDeclared = (resultDoc) => {
    const open = parseResultMixed(resultDoc?.openResult);
    if (!open) return false;
    if (open.digit !== undefined && open.digit !== null && String(open.digit).trim() !== '') {
        return true;
    }
    const single = open.single;
    return single !== undefined && single !== null && String(single).trim() !== '' && single !== '---';
};

export const hasCloseResultDeclared = (resultDoc) => {
    const close = parseResultMixed(resultDoc?.closeResult);
    if (!close) return false;
    if (close.digit !== undefined && close.digit !== null && String(close.digit).trim() !== '') {
        return true;
    }
    const single = close.single;
    return single !== undefined && single !== null && String(single).trim() !== '' && single !== '---';
};

export const hasJodiResultDeclared = (resultDoc) => {
    const jodi = resultDoc?.jodiDigit;
    return jodi !== undefined && jodi !== null && String(jodi).trim() !== '';
};

export const isJodiGameName = (gameName) => {
    const name = (gameName || '').toLowerCase();
    return name === 'jodi' || name === 'jodi digit' || name.includes('jodi');
};

/**
 * Betting status for a market on a given day.
 * - Bets from 12:00 AM IST until each session's time (openTime / closeTime).
 * - openTime = when OPEN result is declared; closeTime = when CLOSE result is declared.
 * - Open / Jodi stop at openTime (or when open result exists).
 * - Close stops at closeTime (or when close result exists).
 */
export const evaluateBettingStatus = (market, resultDoc, { currentTimeStr, currentDay }) => {
    const base = {
        canBet: false,
        isOpenNow: false,
        openSessionOpen: false,
        closeSessionOpen: false,
        jodiOpen: false,
        openResultDeclared: false,
        closeResultDeclared: false,
        jodiResultDeclared: false,
        openBettingBeforeCutoff: false,
        closeBettingBeforeCutoff: false,
    };

    if (!market?.status || market?.isClosed) return base;
    if (!isScheduledOpenOnDay(market, currentDay)) return base;
    if (!isAfterDailyBettingStart(currentTimeStr)) return base;

    const openDeclared = hasOpenResultDeclared(resultDoc);
    const closeDeclared = hasCloseResultDeclared(resultDoc);
    const jodiDeclared = hasJodiResultDeclared(resultDoc);

    const beforeOpenCutoff = isBettingAllowedBeforeDeclare(currentTimeStr, market.openTime);
    const beforeCloseCutoff = isBettingAllowedBeforeDeclare(currentTimeStr, market.closeTime);

    const openSessionOpen = !openDeclared && beforeOpenCutoff;
    const closeSessionOpen = !closeDeclared && beforeCloseCutoff;
    const jodiOpen = !openDeclared && !jodiDeclared && beforeOpenCutoff;
    const canBet = openSessionOpen || closeSessionOpen || jodiOpen;

    return {
        canBet,
        isOpenNow: canBet,
        openSessionOpen,
        closeSessionOpen,
        jodiOpen,
        openResultDeclared: openDeclared,
        closeResultDeclared: closeDeclared,
        jodiResultDeclared: jodiDeclared,
        openBettingBeforeCutoff: beforeOpenCutoff,
        closeBettingBeforeCutoff: beforeCloseCutoff,
    };
};

export const validateBetAllowed = ({
    market,
    resultDoc,
    session,
    gameName,
    currentTimeStr,
    currentDay,
}) => {
    if (!market?.status || market?.isClosed) {
        return { allowed: false, message: 'Market is closed' };
    }
    if (!isScheduledOpenOnDay(market, currentDay)) {
        return { allowed: false, message: 'Market is closed today' };
    }
    if (!isAfterDailyBettingStart(currentTimeStr)) {
        return { allowed: false, message: 'Betting opens daily at 12:00 AM' };
    }

    const status = evaluateBettingStatus(market, resultDoc, { currentTimeStr, currentDay });
    const isJodi = isJodiGameName(gameName);
    const betSession = session === 'close' ? 'close' : 'open';
    const openDeclareLabel = formatDeclareTimeLabel(market.openTime);
    const closeDeclareLabel = formatDeclareTimeLabel(market.closeTime);

    if (isJodi) {
        if (betSession === 'close' && (status.openResultDeclared || status.jodiResultDeclared)) {
            return {
                allowed: false,
                message: 'Close Jodi betting is closed — open result is already declared',
            };
        }
        if (!status.openBettingBeforeCutoff && !status.openResultDeclared) {
            return {
                allowed: false,
                message: `Jodi betting closed at ${openDeclareLabel}`,
            };
        }
        if (!status.jodiOpen) {
            return {
                allowed: false,
                message: status.openResultDeclared
                    ? 'Jodi betting is closed — open result is already declared'
                    : 'Jodi betting is closed for today',
            };
        }
        return { allowed: true };
    }

    if (betSession === 'open') {
        if (status.openResultDeclared) {
            return { allowed: false, message: 'Open betting is closed — result already declared for today' };
        }
        if (!status.openBettingBeforeCutoff) {
            return {
                allowed: false,
                message: `Open betting closed at ${openDeclareLabel}`,
            };
        }
        if (!status.openSessionOpen) {
            return { allowed: false, message: 'Open betting is closed for today' };
        }
        return { allowed: true };
    }

    if (betSession === 'close') {
        if (status.closeResultDeclared) {
            return { allowed: false, message: 'Close betting is closed — result already declared for today' };
        }
        if (!status.closeBettingBeforeCutoff) {
            return {
                allowed: false,
                message: `Close betting closed at ${closeDeclareLabel}`,
            };
        }
        if (!status.closeSessionOpen) {
            return { allowed: false, message: 'Close betting is closed for today' };
        }
        return { allowed: true };
    }

    if (!status.openSessionOpen && !status.closeSessionOpen) {
        return { allowed: false, message: 'Betting is closed — results declared for today' };
    }

    return { allowed: true };
};

export const fetchTodayResultsMap = async (marketIds, date = getTodayDateIST()) => {
    if (!marketIds?.length) return new Map();
    const rows = await ResultModel.find({
        marketId: { $in: marketIds },
        date,
    }).lean();
    return new Map(rows.map((row) => [String(row.marketId), row]));
};

/** @deprecated Use evaluateBettingStatus — kept for imports migrating off time-window betting */
export const computeMarketBettingOpen = (market, resultDoc, context) =>
    evaluateBettingStatus(market, resultDoc, context).isOpenNow;
