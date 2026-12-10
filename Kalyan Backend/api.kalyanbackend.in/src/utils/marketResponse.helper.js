const parseResultObject = (value) => {
    if (!value) return null;
    if (typeof value === 'object') return value;
    try {
        return JSON.parse(value);
    } catch {
        return null;
    }
};

const displayPanaOrDigit = (resultPart) => {
    if (!resultPart) return '---';
    if (resultPart.single) return resultPart.single;
    if (resultPart.digit !== undefined && resultPart.digit !== null && resultPart.digit !== '') {
        return String(resultPart.digit);
    }
    return '---';
};

/**
 * Pick which result record to show on market cards.
 * While betting is open, only today's result is shown (never yesterday's snapshot).
 */
export const resolveMarketResultForDisplay = (market, todayResult, bettingOpen) => {
    if (todayResult) {
        return {
            openResult: todayResult.openResult,
            closeResult: todayResult.closeResult,
            jodiResult: todayResult.jodiDigit,
            result: todayResult,
            resultDate: todayResult.date,
        };
    }
    // No result row for today — do not fall back to stale market snapshot (misleading).
    return { resultDate: null };
};

export const appendResultFields = (market, marketData) => {
    let openResult = parseResultObject(market?.openResult);
    let closeResult = parseResultObject(market?.closeResult);

    if (market?.result && typeof market.result === 'object') {
        openResult = market.result.openResult || openResult;
        closeResult = market.result.closeResult || closeResult;
    }

    marketData.open_panna = displayPanaOrDigit(openResult);
    marketData.open_digit = openResult?.digit ?? '';
    marketData.close_panna = displayPanaOrDigit(closeResult);
    marketData.close_digit = closeResult?.digit ?? '';

    const jodiFromDb = String(market?.jodiResult ?? '').trim();
    const hasOpenDigit = marketData.open_digit !== '';
    const hasCloseDigit = marketData.close_digit !== '';
    if (/^\d{2}$/.test(jodiFromDb)) {
        marketData.jodi = jodiFromDb;
    } else if (hasOpenDigit && hasCloseDigit) {
        marketData.jodi = `${marketData.open_digit}${marketData.close_digit}`;
    } else {
        marketData.jodi = '';
    }

    if (market?.resultDate) {
        marketData.result_date = market.resultDate;
        marketData.result_is_today = true;
    } else {
        marketData.result_date = null;
        marketData.result_is_today = false;
    }

    return marketData;
};
