// import axios from 'axios';
// import moment from 'moment';
// import MarketModel from '../models/market.model.js';
// import ResultModel from '../models/result.model.js';
// import ResultController from '../controllers/result.controller.js';
// import {
//     MARKET2_NAMES,
//     getDisplayGroupForName,
//     getMarketDefaults,
// } from '../constants/marketGroups.js';
// import {
//     getHalfSangamResultFromSinglePana,
//     getHalfSangamBetDigitFromSinglePana,
// } from '../utils/halfSangam.helper.js';
// import {
//     getTrustopeConfig,
//     getTrustopeMarketName as resolveTrustopeMarketName,
//     normalizeMarketName,
//     resolveDbMarketKey,
// } from '../utils/trustope.config.js';

// class ResultService {
//     static toTitleCase(name) {
//         return (name || '').replace(/\b\w/g, (c) => c.toUpperCase());
//     }

//     static buildDefaultDayConfiguration() {
//         return {
//             monday: 1,
//             tuesday: 1,
//             wednesday: 1,
//             thursday: 1,
//             friday: 1,
//             saturday: 1,
//             sunday: 1,
//         };
//     }

//     static buildTimeString(timeHHMMSS) {
//         const today = new Date();
//         const yyyy = today.getFullYear();
//         const mm = String(today.getMonth() + 1).padStart(2, '0');
//         const dd = String(today.getDate()).padStart(2, '0');
//         const normalized = timeHHMMSS.length === 5 ? `${timeHHMMSS}:00` : timeHHMMSS;
//         return `${yyyy}-${mm}-${dd} ${normalized}`;
//     }

//     static resolveGroupFromPayload(payload = {}, marketKey = '') {
//         const parent = (payload.parent_market || '').toLowerCase();
//         if (parent.includes('market 2') || parent.includes('disawar')) return 'disawar';
//         if (parent.includes('starline')) return 'starline';
//         const key = (marketKey || '').trim().toLowerCase();
//         if (MARKET2_NAMES.includes(key)) return 'disawar';
//         return getDisplayGroupForName(key);
//     }

//     static async ensureMarketForPayload(payload = {}) {
//         const rawName = (payload.market_name || '').trim();
//         if (!rawName) return null;

//         let market = await this.findMarketByTrustopeName(rawName);
//         if (market) return market;

//         const marketKey = resolveDbMarketKey(rawName) || this.normalizeName(rawName);
//         const defaults = getMarketDefaults(marketKey);
//         const displayGroup = this.resolveGroupFromPayload(payload, marketKey);

//         market = await MarketModel.create({
//             name: this.toTitleCase(marketKey),
//             displayGroup,
//             openTime: this.buildTimeString(defaults?.open || '10:00:00'),
//             closeTime: this.buildTimeString(defaults?.close || '12:00:00'),
//             dayConfiguration: this.buildDefaultDayConfiguration(),
//             status: true,
//             marketType: 'KalyanBoss',
//         });

//         return market;
//     }

//     static getConfig() {
//         return getTrustopeConfig();
//     }

//     static normalizeName(name) {
//         return normalizeMarketName(name);
//     }

//     static getTrustopeMarketName(dbMarketName) {
//         return resolveTrustopeMarketName(dbMarketName);
//     }

//     static getDigitFromPana(pana) {
//         if (!pana) return null;
//         let sum = 0;
//         for (const char of pana) {
//             if (!Number.isNaN(parseInt(char, 10))) {
//                 sum += parseInt(char, 10);
//             }
//         }
//         return (sum % 10).toString();
//     }

//     static isValidResultValue(value) {
//         if (value === undefined || value === null) return false;
//         const trimmed = String(value).trim();
//         return trimmed.length > 0 && !trimmed.includes('*') && trimmed !== '--';
//     }

//     static parseTrustopeItem(item) {
//         if (!item?.aankdo_date) return null;

//         const openPana = item.aankdo_open;
//         const closePana = item.aankdo_close;
//         const openDigit = item.figure_open;
//         const closeDigit = item.figure_close;
//         const jodi = item.jodi;

//         const hasOpen = this.isValidResultValue(openPana) || this.isValidResultValue(openDigit);
//         const hasClose = this.isValidResultValue(closePana) || this.isValidResultValue(closeDigit);

//         if (!hasOpen && !hasClose) {
//             return this.parseSattaResultString(jodi);
//         }

//         const resolvedOpenDigit = openDigit || this.getDigitFromPana(openPana);
//         const resolvedCloseDigit = closeDigit || this.getDigitFromPana(closePana);

//         return {
//             openResult: {
//                 single: openPana || null,
//                 double: openPana || null,
//                 triple: openPana || null,
//                 digit: resolvedOpenDigit,
//             },
//             closeResult: {
//                 single: closePana || null,
//                 double: closePana || null,
//                 triple: closePana || null,
//                 digit: resolvedCloseDigit,
//             },
//             singleDigit: `${resolvedOpenDigit || '0'}-${resolvedCloseDigit || '0'}`,
//             jodiDigit: jodi || `${resolvedOpenDigit || ''}${resolvedCloseDigit || ''}`,
//             singlePana: hasOpen && hasClose ? `${openPana}-${closePana}` : (openPana || closePana || null),
//             doublePana: hasOpen && hasClose ? `${openPana}-${closePana}` : null,
//             triplePana: hasOpen && hasClose ? `${openPana}-${closePana}` : null,
//             halfSangam: getHalfSangamResultFromSinglePana(
//                 hasOpen && hasClose ? `${openPana}-${closePana}` : (openPana || closePana)
//             ),
//             fullSangam: hasOpen && hasClose ? `${openPana}-${closePana}` : null,
//         };
//     }

//     static parseSattaResultString(resultStr) {
//         if (!this.isValidResultValue(resultStr)) return null;

//         const digits = String(resultStr).trim();
//         if (!/^\d{2}$/.test(digits)) return null;

//         const openDigit = digits[0];
//         const closeDigit = digits[1];

//         return {
//             openResult: {
//                 single: null,
//                 double: null,
//                 triple: null,
//                 digit: openDigit,
//             },
//             closeResult: {
//                 single: null,
//                 double: null,
//                 triple: null,
//                 digit: closeDigit,
//             },
//             singleDigit: `${openDigit}-${closeDigit}`,
//             jodiDigit: digits,
//             singlePana: null,
//             doublePana: null,
//             triplePana: null,
//             halfSangam: null,
//             fullSangam: null,
//         };
//     }

//     static pickLatestTrustopeResult(results, trustopeMarketName, preferDate) {
//         if (!Array.isArray(results) || results.length === 0) return null;

//         const target = trustopeMarketName.toUpperCase();
//         const filtered = results.filter((row) => {
//             const name = (row.market_name || '').toUpperCase();
//             if (name !== target) return false;
//             if (name.includes('PM JODI PANEL')) return false;
//             return true;
//         });

//         if (filtered.length === 0) return null;
//         return filtered.find((row) => row.aankdo_date === preferDate) || filtered[0];
//     }

//     static async fetchTrustopeMarketResult(trustopeMarketName) {
//         const { apiKey, resultsUrl } = this.getConfig();
//         if (!apiKey) return null;

//         const response = await axios.get(resultsUrl, {
//             params: {
//                 market_name: trustopeMarketName,
//                 api_key: apiKey,
//             },
//             headers: {
//                 'X-API-Key': apiKey,
//             },
//             timeout: 30000,
//             validateStatus: (status) => status < 500,
//         });

//         if (response.status === 404 || !response.data?.success) {
//             return null;
//         }

//         return response.data;
//     }

//     static applyParsedResult(resultDoc, parsed) {
//         let changed = false;

//         const assignField = (field, value) => {
//             if (value === undefined || value === null) return;
//             const current = resultDoc[field];
//             const next = typeof value === 'object' ? JSON.stringify(value) : value;
//             const prev = typeof current === 'object' ? JSON.stringify(current) : current;
//             if (next !== prev) {
//                 resultDoc[field] = value;
//                 changed = true;
//             }
//         };

//         assignField('openResult', parsed.openResult);
//         assignField('closeResult', parsed.closeResult);
//         assignField('singleDigit', parsed.singleDigit);
//         assignField('jodiDigit', parsed.jodiDigit);
//         assignField('singlePana', parsed.singlePana);
//         assignField('doublePana', parsed.doublePana);
//         assignField('triplePana', parsed.triplePana);
//         assignField('halfSangam', parsed.halfSangam);
//         assignField('fullSangam', parsed.fullSangam);

//         return changed;
//     }

//     static async recalculateWinnersForResult(marketId, date, resultDoc) {
//         await ResultController.settleAllSessionsForResult(
//             marketId,
//             date,
//             resultDoc,
//             { forceRecalculate: true }
//         );
//     }

//     static async saveResultForMarket(market, parsed, resultDate) {
//         let resultDoc = await ResultModel.findOne({
//             marketId: market._id,
//             date: resultDate,
//         });

//         if (!resultDoc) {
//             resultDoc = new ResultModel({
//                 marketId: market._id,
//                 date: resultDate,
//             });
//         }

//         const changed = this.applyParsedResult(resultDoc, parsed);
//         if (!changed) return false;

//         await resultDoc.save();

//         if (resultDoc.openResult) {
//             market.openResult = JSON.stringify(resultDoc.openResult);
//         }
//         if (resultDoc.closeResult) {
//             market.closeResult = JSON.stringify(resultDoc.closeResult);
//         }
//         if (resultDoc.jodiDigit) {
//             market.jodiResult = resultDoc.jodiDigit;
//         }
//         market.result = resultDoc._id;
//         await market.save();

//         await this.recalculateWinnersForResult(
//             market._id,
//             resultDate,
//             resultDoc
//         );

//         return true;
//     }

//     static async findMarketByTrustopeName(marketName) {
//         const dbKey = resolveDbMarketKey(marketName);
//         if (dbKey) {
//             const escaped = dbKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
//             const directMatch = await MarketModel.findOne({
//                 name: { $regex: new RegExp(`^${escaped}$`, 'i') },
//                 status: true,
//             });
//             if (directMatch) return directMatch;
//         }

//         const normalizedIncoming = this.normalizeName(marketName);
//         const markets = await MarketModel.find({ status: true });

//         for (const market of markets) {
//             const dbKey = this.normalizeName(market.name);
//             const trustopeName = this.normalizeName(this.getTrustopeMarketName(market.name));
//             const incomingKey = this.normalizeName(marketName);

//             if (dbKey === normalizedIncoming) return market;
//             if (trustopeName === incomingKey) return market;
//             if (this.getTrustopeMarketName(market.name).toUpperCase() === (marketName || '').toUpperCase()) {
//                 return market;
//             }
//         }

//         return null;
//     }

//     static async applyTrustopePayload(payload) {
//         const parsed = this.parseTrustopeItem(payload);
//         if (!parsed) {
//             return { success: false, message: 'Invalid Trustope payload' };
//         }

//         const market = await this.ensureMarketForPayload(payload);
//         if (!market) {
//             return { success: false, message: `No matching market for ${payload.market_name}` };
//         }

//         const updated = await this.saveResultForMarket(market, parsed, payload.aankdo_date);
//         return {
//             success: true,
//             updated,
//             market: market.name,
//             date: payload.aankdo_date,
//         };
//     }

//     static async syncExternalResults() {
//         const { apiKey } = this.getConfig();
//         if (!apiKey) {
//             console.log('[ResultSync] TRUSTOPE_API_KEY not configured, skipping external sync');
//             return { success: false, message: 'API key not configured' };
//         }

//         try {
//             console.log('[ResultSync] Fetching live results from Trustope API...');

//             // Sync all active markets so newly onboarded Trustope markets keep updating.
//             const markets = await MarketModel.find({ status: true });
//             const todayDate = moment().utcOffset('+05:30').format('YYYY-MM-DD');

//             let updatedCount = 0;
//             let skippedCount = 0;
//             const skipReasons = [];

//             for (const market of markets) {
//                 const trustopeName = this.getTrustopeMarketName(market.name);

//                 try {
//                     const response = await this.fetchTrustopeMarketResult(trustopeName);

//                     if (!response || !Array.isArray(response.results)) {
//                         skippedCount++;
//                         skipReasons.push(`${market.name}: API returned no data`);
//                         continue;
//                     }

//                     const latest = this.pickLatestTrustopeResult(response.results, trustopeName, todayDate);
//                     if (!latest) {
//                         skippedCount++;
//                         skipReasons.push(`${market.name}: no result for ${trustopeName}`);
//                         continue;
//                     }

//                     const parsed = this.parseTrustopeItem(latest);
//                     if (!parsed) {
//                         skippedCount++;
//                         skipReasons.push(`${market.name}: could not parse result`);
//                         continue;
//                     }

//                     const resultDate = latest.aankdo_date || todayDate;
//                     const updated = await this.saveResultForMarket(market, parsed, resultDate);

//                     if (updated) {
//                         updatedCount++;
//                         console.log(`[ResultSync] Updated ${market.name} via Trustope (${trustopeName}) for ${resultDate}`);
//                     } else {
//                         skippedCount++;
//                     }
//                 } catch (marketError) {
//                     skippedCount++;
//                     const message = marketError?.response?.data?.message || marketError.message;
//                     skipReasons.push(`${market.name}: ${message}`);
//                     console.warn(`[ResultSync] Failed for ${market.name} (${trustopeName}):`, message);
//                 }
//             }

//             console.log(`[ResultSync] Completed. Updated: ${updatedCount}, Skipped: ${skippedCount}`);
//             if (skipReasons.length > 0) {
//                 console.log('[ResultSync] Skip sample:', skipReasons.slice(0, 8).join(' | '));
//             }

//             return {
//                 success: true,
//                 updated: updatedCount,
//                 skipped: skippedCount,
//                 skipReasons,
//                 message: 'Trustope results synced successfully',
//             };
//         } catch (error) {
//             console.error('[ResultSync] Error:', error?.response?.data || error.message);
//             return {
//                 success: false,
//                 message: error?.response?.data?.message || error.message,
//             };
//         }
//     }
// }

// export default ResultService;



import axios from 'axios';
import moment from 'moment';
import MarketModel from '../models/market.model.js';
import ResultModel from '../models/result.model.js';
import BetModel from '../models/bet.model.js';
import ResultController from '../controllers/result.controller.js';
import {
    MARKET2_NAMES,
    getDisplayGroupForName,
    getMarketDefaults,
    isHiddenAppMarket,
    resolveDisplayGroupFromParent,
} from '../constants/marketGroups.js';
import { getHalfSangamResultDisplay } from '../utils/halfSangam.helper.js';
import {
    getTrustopeConfig,
    getTrustopeMarketName as resolveTrustopeMarketName,
    normalizeMarketName,
    resolveDbMarketKey,
} from '../utils/trustope.config.js';
import { resolveMarketSchedule } from '../utils/marketSchedule.helper.js';
import { isPlaceholderMarketSchedule } from '../utils/marketTime.helper.js';

class ResultService {
    static toTitleCase(name) {
        return (name || '').replace(/\b\w/g, (c) => c.toUpperCase());
    }

    static buildDefaultDayConfiguration() {
        return {
            monday: 1,
            tuesday: 1,
            wednesday: 1,
            thursday: 1,
            friday: 1,
            saturday: 1,
            sunday: 1,
        };
    }

    static buildTimeString(timeHHMMSS) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const normalized = timeHHMMSS.length === 5 ? `${timeHHMMSS}:00` : timeHHMMSS;
        return `${yyyy}-${mm}-${dd} ${normalized}`;
    }

    static resolveGroupFromPayload(payload = {}, marketKey = '') {
        return resolveDisplayGroupFromParent(payload.parent_market, marketKey);
    }

    static async ensureMarketForPayload(payload = {}) {
        const rawName = (payload.market_name || '').trim();
        if (!rawName) return null;

        const marketKey = resolveDbMarketKey(rawName) || this.normalizeName(rawName);
        if (isHiddenAppMarket(marketKey)) {
            console.log(`[ResultSync] Skipping hidden market from webhook: ${rawName}`);
            return null;
        }

        const displayGroup = this.resolveGroupFromPayload(payload, marketKey);
        if (displayGroup === 'hidden') return null;

        const sourceId = payload.refMarket_id ?? payload.refMarketId ?? null;
        let market = await this.findMarketByTrustopeName(rawName);
        const schedule = resolveMarketSchedule(marketKey);

        if (market) {
            let changed = false;
            // The market's group is the admin's choice (the Game Name page it was added on).
            if (sourceId != null && market.sourceId !== sourceId) {
                market.sourceId = sourceId;
                changed = true;
            }
            if (isPlaceholderMarketSchedule(market) && schedule.fromDefaults) {
                market.openTime = schedule.openTime;
                market.closeTime = schedule.closeTime;
                changed = true;
            }
            if (changed) {
                await market.save();
                console.log(`[ResultSync] Updated market from webhook: ${market.name}`);
            }
            return market;
        }

        // Admin owns the market list: a market they haven't added (or have deleted) gets no results.
        return null;
    }

    static getConfig() {
        return getTrustopeConfig();
    }

    static normalizeName(name) {
        return normalizeMarketName(name);
    }

    static getTrustopeMarketName(dbMarketName) {
        return resolveTrustopeMarketName(dbMarketName);
    }

    static getDigitFromPana(pana) {
        if (!pana) return null;
        let sum = 0;
        for (const char of pana) {
            if (!Number.isNaN(parseInt(char, 10))) {
                sum += parseInt(char, 10);
            }
        }
        return (sum % 10).toString();
    }

    static isValidResultValue(value) {
        if (value === undefined || value === null) return false;
        const trimmed = String(value).trim();
        return trimmed.length > 0 && !trimmed.includes('*') && trimmed !== '--';
    }

    static parseTrustopeItem(item) {
        if (!item?.aankdo_date) return null;

        const openPana = item.aankdo_open;
        const closePana = item.aankdo_close;
        const openDigit = item.figure_open;
        const closeDigit = item.figure_close;
        const jodi = item.jodi;

        const hasOpen = this.isValidResultValue(openPana) || this.isValidResultValue(openDigit);
        const hasClose = this.isValidResultValue(closePana) || this.isValidResultValue(closeDigit);

        if (!hasOpen && !hasClose) {
            return this.parseSattaResultString(jodi);
        }

        const resolvedOpenDigit = openDigit || this.getDigitFromPana(openPana);
        const resolvedCloseDigit = closeDigit || this.getDigitFromPana(closePana);
        const resolvedJodi = jodi || (hasOpen && hasClose
            ? `${resolvedOpenDigit || ''}${resolvedCloseDigit || ''}`
            : null);

        return {
            openResult: {
                single: openPana || null,
                double: openPana || null,
                triple: openPana || null,
                digit: resolvedOpenDigit,
            },
            closeResult: {
                single: closePana || null,
                double: closePana || null,
                triple: closePana || null,
                digit: resolvedCloseDigit,
            },
            singleDigit: hasOpen && hasClose
                ? `${resolvedOpenDigit}-${resolvedCloseDigit}`
                : (hasOpen ? `${resolvedOpenDigit}-*` : (hasClose ? `*-${resolvedCloseDigit}` : null)),
            jodiDigit: resolvedJodi,
            singlePana: hasOpen && hasClose ? `${openPana}-${closePana}` : (openPana || closePana || null),
            doublePana: hasOpen && hasClose ? `${openPana}-${closePana}` : null,
            triplePana: hasOpen && hasClose ? `${openPana}-${closePana}` : null,
            halfSangam: getHalfSangamResultDisplay({
                openPana, openDigit: resolvedOpenDigit, closePana, closeDigit: resolvedCloseDigit,
            }),
            fullSangam: hasOpen && hasClose ? `${openPana}-${closePana}` : null,
        };
    }

    static parseSattaResultString(resultStr) {
        if (!this.isValidResultValue(resultStr)) return null;

        const digits = String(resultStr).trim();
        if (!/^\d{2}$/.test(digits)) return null;

        const openDigit = digits[0];
        const closeDigit = digits[1];

        return {
            openResult: {
                single: null,
                double: null,
                triple: null,
                digit: openDigit,
            },
            closeResult: {
                single: null,
                double: null,
                triple: null,
                digit: closeDigit,
            },
            singleDigit: `${openDigit}-${closeDigit}`,
            jodiDigit: digits,
            singlePana: null,
            doublePana: null,
            triplePana: null,
            halfSangam: null,
            fullSangam: null,
        };
    }

    static pickLatestTrustopeResult(results, trustopeMarketName, preferDate) {
        if (!Array.isArray(results) || results.length === 0) return null;

        const target = trustopeMarketName.toUpperCase();
        const filtered = results.filter((row) => {
            const name = (row.market_name || '').toUpperCase();
            if (name !== target) return false;
            if (name.includes('PM JODI PANEL')) return false;
            return true;
        });

        if (filtered.length === 0) return null;
        return filtered.find((row) => row.aankdo_date === preferDate) || filtered[0];
    }

    // Returns every result row for this market (all dates Trustope included in the
    // response), newest first. Used by syncExternalResults to check today AND
    // yesterday each cycle, instead of only ever looking at "today" — this is what
    // was causing results to get permanently missed if a cycle ran before Trustope's
    // data had fully landed (e.g. Disawar's after-midnight draw).
    static pickAllTrustopeResults(results, trustopeMarketName) {
        if (!Array.isArray(results) || results.length === 0) return [];

        const target = trustopeMarketName.toUpperCase();
        return results
            .filter((row) => {
                const name = (row.market_name || '').toUpperCase();
                if (name !== target) return false;
                if (name.includes('PM JODI PANEL')) return false;
                return true;
            })
            .sort((a, b) => (a.aankdo_date < b.aankdo_date ? 1 : -1));
    }

    static isDisawarMarket(market) {
        if (!market) return false;
        if (market.displayGroup === 'disawar') return true;
        const key = normalizeMarketName(market.name);
        return MARKET2_NAMES.includes(key);
    }

    /** Trustope sometimes sends 2 rows for the same date (panel + jodi). Pick one. */
    static pickBestTrustopeRowForDate(rows, market) {
        if (!rows?.length) return null;
        if (rows.length === 1) return rows[0];

        if (this.isDisawarMarket(market)) {
            const jodiOnly = rows.find(
                (row) => row?.jodi
                    && !this.isValidResultValue(row.aankdo_open)
                    && !this.isValidResultValue(row.aankdo_close),
            );
            if (jodiOnly) return jodiOnly;
        }

        const withPana = rows.find(
            (row) => this.isValidResultValue(row.aankdo_open) && this.isValidResultValue(row.aankdo_close),
        );
        return withPana || rows[0];
    }

    static groupTrustopeRowsByDate(rows) {
        const byDate = new Map();
        for (const row of rows) {
            const date = row?.aankdo_date;
            if (!date) continue;
            if (!byDate.has(date)) byDate.set(date, []);
            byDate.get(date).push(row);
        }
        return byDate;
    }

    static async refreshMarketResultSnapshot(market) {
        const todayDate = moment().utcOffset('+05:30').format('YYYY-MM-DD');
        const yesterdayDate = moment().utcOffset('+05:30').subtract(1, 'day').format('YYYY-MM-DD');

        let latest = await ResultModel.findOne({
            marketId: market._id,
            date: { $in: [todayDate, yesterdayDate] },
        }).sort({ date: -1 });

        if (!latest) {
            latest = await ResultModel.findOne({ marketId: market._id }).sort({ date: -1 });
        }
        if (!latest) return false;

        if (latest.openResult) {
            market.openResult = typeof latest.openResult === 'string'
                ? latest.openResult
                : JSON.stringify(latest.openResult);
        }
        if (latest.closeResult) {
            market.closeResult = typeof latest.closeResult === 'string'
                ? latest.closeResult
                : JSON.stringify(latest.closeResult);
        }
        if (latest.jodiDigit) {
            market.jodiResult = latest.jodiDigit;
        }
        market.result = latest._id;
        await market.save();
        return true;
    }

    static async fetchTrustopeMarketResult(trustopeMarketName) {
        const { apiKey, resultsUrl } = this.getConfig();
        if (!apiKey) return null;

        const response = await axios.get(resultsUrl, {
            params: {
                market_name: trustopeMarketName,
                api_key: apiKey,
            },
            headers: {
                'X-API-Key': apiKey,
            },
            timeout: 30000,
            validateStatus: (status) => status < 500,
        });

        if (response.status === 404 || !response.data?.success) {
            return null;
        }

        return response.data;
    }

    static hasResultPartData(resultPart) {
        if (!resultPart) return false;
        return !!(resultPart.single || resultPart.digit);
    }

    static mergeResultPart(existing, incoming) {
        if (!this.hasResultPartData(incoming)) return existing || null;
        const base = existing && typeof existing === 'object' ? { ...existing } : {};
        return {
            single: incoming.single ?? base.single ?? null,
            double: incoming.double ?? base.double ?? incoming.single ?? base.double ?? null,
            triple: incoming.triple ?? base.triple ?? incoming.single ?? base.triple ?? null,
            digit: incoming.digit ?? base.digit ?? null,
        };
    }

    static applyParsedResult(resultDoc, parsed) {
        let changed = false;

        const assignField = (field, value) => {
            if (value === undefined || value === null) return;
            const current = resultDoc[field];
            const next = typeof value === 'object' ? JSON.stringify(value) : value;
            const prev = typeof current === 'object' ? JSON.stringify(current) : current;
            if (next !== prev) {
                resultDoc[field] = value;
                changed = true;
            }
        };

        const mergedOpen = this.mergeResultPart(resultDoc.openResult, parsed.openResult);
        if (mergedOpen && JSON.stringify(mergedOpen) !== JSON.stringify(resultDoc.openResult || null)) {
            resultDoc.openResult = mergedOpen;
            changed = true;
        }

        const mergedClose = this.mergeResultPart(resultDoc.closeResult, parsed.closeResult);
        if (mergedClose && JSON.stringify(mergedClose) !== JSON.stringify(resultDoc.closeResult || null)) {
            resultDoc.closeResult = mergedClose;
            changed = true;
        }

        assignField('singleDigit', parsed.singleDigit);
        if (parsed.jodiDigit && /^\d{2}$/.test(String(parsed.jodiDigit).trim())) {
            assignField('jodiDigit', parsed.jodiDigit);
        }
        assignField('singlePana', parsed.singlePana);
        assignField('doublePana', parsed.doublePana);
        assignField('triplePana', parsed.triplePana);
        assignField('halfSangam', parsed.halfSangam);
        assignField('fullSangam', parsed.fullSangam);

        // Rebuild singleDigit/jodi when both sessions are present after merge.
        const openDigit = resultDoc.openResult?.digit;
        const closeDigit = resultDoc.closeResult?.digit;
        if (openDigit != null && closeDigit != null) {
            const singleDigit = `${openDigit}-${closeDigit}`;
            const jodiDigit = `${openDigit}${closeDigit}`;
            if (resultDoc.singleDigit !== singleDigit) {
                resultDoc.singleDigit = singleDigit;
                changed = true;
            }
            if (resultDoc.jodiDigit !== jodiDigit) {
                resultDoc.jodiDigit = jodiDigit;
                changed = true;
            }
        }

        return changed;
    }

    static async recalculateWinnersForResult(marketId, date, resultDoc) {
        await ResultController.settleAllSessionsForResult(
            marketId,
            date,
            resultDoc,
            { forceRecalculate: true }
        );
    }

    /** Settle pending bets when a Result row already exists but settlement was skipped. */
    static async settlePendingBetsWithExistingResults() {
        const pending = await BetModel.find({ status: 'PENDING' })
            .select('marketId date')
            .lean();

        const seen = new Set();
        let settled = 0;

        for (const bet of pending) {
            const key = `${bet.marketId}:${bet.date}`;
            if (seen.has(key)) continue;
            seen.add(key);

            const result = await ResultModel.findOne({
                marketId: bet.marketId,
                date: bet.date,
            });
            if (!result) continue;

            const hasData = result.openResult || result.closeResult || result.jodiDigit;
            if (!hasData) continue;

            await this.recalculateWinnersForResult(bet.marketId, bet.date, result);
            settled += 1;
        }

        if (settled > 0) {
            console.log(`[ResultSync] Settled pending bets for ${settled} market/date pair(s)`);
        }

        return settled;
    }

    static async saveResultForMarket(market, parsed, resultDate) {
        let resultDoc = await ResultModel.findOne({
            marketId: market._id,
            date: resultDate,
        });

        if (!resultDoc) {
            resultDoc = new ResultModel({
                marketId: market._id,
                date: resultDate,
            });
        }

        const changed = this.applyParsedResult(resultDoc, parsed);

        if (changed) {
            await resultDoc.save();

            if (resultDoc.openResult) {
                market.openResult = JSON.stringify(resultDoc.openResult);
            }
            if (resultDoc.closeResult) {
                market.closeResult = JSON.stringify(resultDoc.closeResult);
            }
            if (resultDoc.jodiDigit) {
                market.jodiResult = resultDoc.jodiDigit;
            }
            market.result = resultDoc._id;
            await market.save();
        }

        const hasSettleable = resultDoc.openResult || resultDoc.closeResult || resultDoc.jodiDigit;
        if (hasSettleable) {
            await this.recalculateWinnersForResult(
                market._id,
                resultDate,
                resultDoc,
            );
        }

        return changed || !!hasSettleable;
    }

    static async findMarketByTrustopeName(marketName) {
        const dbKey = resolveDbMarketKey(marketName);
        if (dbKey) {
            const escaped = dbKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const directMatch = await MarketModel.findOne({
                name: { $regex: new RegExp(`^${escaped}$`, 'i') },
                status: true,
            });
            if (directMatch) return directMatch;
        }

        const normalizedIncoming = this.normalizeName(marketName);
        const markets = await MarketModel.find({ status: true });

        for (const market of markets) {
            const dbKey = this.normalizeName(market.name);
            const trustopeName = this.normalizeName(this.getTrustopeMarketName(market.name));
            const incomingKey = this.normalizeName(marketName);

            if (dbKey === normalizedIncoming) return market;
            if (trustopeName === incomingKey) return market;
            if (this.getTrustopeMarketName(market.name).toUpperCase() === (marketName || '').toUpperCase()) {
                return market;
            }
        }

        return null;
    }

    static async applyTrustopePayload(payload) {
        const parsed = this.parseTrustopeItem(payload);
        if (!parsed) {
            return { success: false, message: 'Invalid Trustope payload' };
        }

        const market = await this.ensureMarketForPayload(payload);
        if (!market) {
            return { success: false, message: `No matching market for ${payload.market_name}` };
        }

        const updated = await this.saveResultForMarket(market, parsed, payload.aankdo_date);
        return {
            success: true,
            updated,
            market: market.name,
            date: payload.aankdo_date,
        };
    }

    static async syncExternalResults() {
        const { apiKey } = this.getConfig();
        if (!apiKey) {
            console.log('[ResultSync] TRUSTOPE_API_KEY not configured, skipping external sync');
            return { success: false, message: 'API key not configured' };
        }

        try {
            console.log('[ResultSync] Fetching live results from Trustope API...');

            const MarketService = (await import('./market.service.js')).default;
            const provision = await MarketService.provisionMarketsFromTrustopeMapping();
            if (provision.created > 0) {
                console.log(`[ResultSync] Provisioned ${provision.created} new market(s) from Trustope mapping API`);
            }

            const markets = await MarketModel.find({ status: true });
            const todayDate = moment().utcOffset('+05:30').format('YYYY-MM-DD');
            const yesterdayDate = moment().utcOffset('+05:30').subtract(1, 'day').format('YYYY-MM-DD');
            const allowedDates = new Set([todayDate, yesterdayDate]);

            let updatedCount = 0;
            let skippedCount = 0;
            const skipReasons = [];

            for (const market of markets) {
                const trustopeName = this.getTrustopeMarketName(market.name);

                try {
                    const response = await this.fetchTrustopeMarketResult(trustopeName);

                    if (!response || !Array.isArray(response.results)) {
                        skippedCount++;
                        skipReasons.push(`${market.name}: API returned no data`);
                        continue;
                    }

                    // Link the Trustope id to this admin-added market (never creates markets)
                    if (response.results.length > 0 && !market.sourceId) {
                        const sampleRow = response.results.find(
                            (row) => (row.market_name || '').toUpperCase() === trustopeName.toUpperCase(),
                        );
                        if (sampleRow) {
                            await this.ensureMarketForPayload(sampleRow);
                        }
                    }

                    // Only ever consider today's and yesterday's rows — this covers
                    // markets like Disawar whose draw crosses midnight, without ever
                    // touching/backfilling older, already-settled results.
                    const rows = this.pickAllTrustopeResults(response.results, trustopeName)
                        .filter((row) => allowedDates.has(row.aankdo_date));

                    if (rows.length === 0) {
                        skippedCount++;
                        skipReasons.push(`${market.name}: no result for ${trustopeName}`);
                        continue;
                    }

                    const rowsByDate = this.groupTrustopeRowsByDate(rows);
                    let marketUpdated = false;

                    for (const [, dateRows] of rowsByDate) {
                        const row = this.pickBestTrustopeRowForDate(dateRows, market);
                        if (!row) continue;

                        const parsed = this.parseTrustopeItem(row);
                        if (!parsed) continue;

                        const resultDate = row.aankdo_date || todayDate;
                        try {
                            const updated = await this.saveResultForMarket(market, parsed, resultDate);
                            if (updated) {
                                marketUpdated = true;
                                console.log(`[ResultSync] Updated ${market.name} via Trustope (${trustopeName}) for ${resultDate}`);
                            }
                        } catch (rowError) {
                            console.warn(`[ResultSync] Failed saving ${market.name} for ${resultDate}:`, rowError.message);
                        }
                    }

                    await this.refreshMarketResultSnapshot(market);

                    if (marketUpdated) {
                        updatedCount++;
                    } else {
                        skippedCount++;
                    }
                } catch (marketError) {
                    skippedCount++;
                    const message = marketError?.response?.data?.message || marketError.message;
                    skipReasons.push(`${market.name}: ${message}`);
                    console.warn(`[ResultSync] Failed for ${market.name} (${trustopeName}):`, message);
                }
            }

            console.log(`[ResultSync] Completed. Updated: ${updatedCount}, Skipped: ${skippedCount}`);
            if (skipReasons.length > 0) {
                console.log('[ResultSync] Skip sample:', skipReasons.slice(0, 8).join(' | '));
            }

            const settledPending = await this.settlePendingBetsWithExistingResults();

            return {
                success: true,
                updated: updatedCount,
                skipped: skippedCount,
                settledPending,
                skipReasons,
                message: 'Trustope results synced successfully',
            };
        } catch (error) {
            console.error('[ResultSync] Error:', error?.response?.data || error.message);
            return {
                success: false,
                message: error?.response?.data?.message || error.message,
            };
        }
    }
}

export default ResultService;