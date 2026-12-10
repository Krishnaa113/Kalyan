import axios from 'axios';
import MarketFromModel from '../models/market.model.js';
import { ALL_ALLOWED_MARKETS, getMarketDefaults, getDisplayGroupForName, isHiddenAppMarket, resolveDisplayGroupFromParent } from '../constants/marketGroups.js';
import { buildTimeString, extractTimePart } from '../utils/marketTime.helper.js';
import {
    getTrustopeConfig,
    resolveDbMarketKey,
    normalizeDayFlag,
    buildDefaultDayConfiguration,
} from '../utils/trustope.config.js';

const toTitleCase = (name) => name.replace(/\b\w/g, (c) => c.toUpperCase());

class MarketService {
    /**
     * Create/update every market from Trustope mapping API (not limited to hardcoded list).
     */
    static async provisionMarketsFromTrustopeMapping() {
        const { apiKey, mappingUrl } = getTrustopeConfig();
        if (!apiKey) {
            return { success: false, message: 'TRUSTOPE_API_KEY not configured', created: 0, updated: 0 };
        }

        try {
            const response = await axios.post(
                mappingUrl,
                { token: apiKey },
                {
                    timeout: 30000,
                    headers: { 'X-API-Key': apiKey },
                    validateStatus: () => true,
                }
            );

            const rows = Array.isArray(response.data?.data) ? response.data.data : [];
            if (!rows.length) {
                return { success: true, created: 0, updated: 0, message: 'Mapping API returned no rows' };
            }

            let created = 0;
            let updated = 0;
            const skipped = [];

            for (const row of rows) {
                const marketKey = resolveDbMarketKey(row.market_name);
                if (!marketKey || isHiddenAppMarket(marketKey)) {
                    skipped.push(row.market_name);
                    continue;
                }

                const displayGroup = resolveDisplayGroupFromParent(
                    row.parent_market || row.parentMarket,
                    marketKey,
                );
                if (displayGroup === 'hidden') continue;

                const openRaw = row.open_time || row.openTime;
                const closeRaw = row.close_time || row.closeTime;
                const openPart = extractTimePart(openRaw);
                const closePart = extractTimePart(closeRaw);
                const defaults = getMarketDefaults(marketKey);

                const marketData = {
                    sourceId: row.id ?? row.refMarket_id ?? undefined,
                    name: toTitleCase(marketKey),
                    displayGroup,
                    openTime: buildTimeString(openPart || defaults?.open || '10:00:00'),
                    closeTime: buildTimeString(closePart || defaults?.close || '12:00:00'),
                    isStarline: row.is_starline === 1,
                    status: true,
                    marketType: 'KalyanBoss',
                    dayConfiguration: {
                        monday: normalizeDayFlag(row.monday),
                        tuesday: normalizeDayFlag(row.tuesday),
                        wednesday: normalizeDayFlag(row.wednesday),
                        thursday: normalizeDayFlag(row.thursday),
                        friday: normalizeDayFlag(row.friday),
                        saturday: normalizeDayFlag(row.saturday),
                        sunday: normalizeDayFlag(row.sunday),
                    },
                };

                const existing = await MarketFromModel.findOne({
                    name: { $regex: new RegExp(`^${marketKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
                });

                // Admin owns the market list: never re-create a deleted market or overwrite
                // the admin's group / on-off choice. Only link the Trustope id for results.
                if (existing && marketData.sourceId != null && existing.sourceId !== marketData.sourceId) {
                    await MarketFromModel.updateOne({ _id: existing._id }, { $set: { sourceId: marketData.sourceId } });
                    updated++;
                } else if (!existing) {
                    skipped.push(marketData.name); // not in admin list: admin adds it if wanted
                }
            }

            return { success: true, created, updated, skipped, count: created + updated };
        } catch (error) {
            console.warn('[MarketProvision] Error:', error?.response?.data || error.message);
            return { success: false, message: error.message, created: 0, updated: 0 };
        }
    }

  /**
   * Fetch market open/close schedules using TRUSTOPE_API_KEY (matka-api mapping-list).
   * Falls back to local defaults when the provider returns no rows.
   */
    static async syncMarkets({ fallbackToDefaults = true } = {}) {
        const { apiKey, mappingUrl } = getTrustopeConfig();

        if (!apiKey) {
            return { success: false, message: 'TRUSTOPE_API_KEY not configured' };
        }

        try {
            console.log('[MarketSync] Fetching schedules via Trustope key from mapping API...');
            const response = await axios.post(
                mappingUrl,
                { token: apiKey },
                {
                    timeout: 30000,
                    headers: { 'X-API-Key': apiKey },
                    validateStatus: () => true,
                }
            );

            const rows = Array.isArray(response.data?.data) ? response.data.data : [];
            let syncedCount = 0;
            const skipped = [];

            if (rows.length > 0) {
                for (const market of rows) {
                    const marketKey = resolveDbMarketKey(market.market_name);
                    if (!marketKey || !ALL_ALLOWED_MARKETS.includes(marketKey)) {
                        continue;
                    }

                    const openRaw = market.open_time || market.openTime;
                    const closeRaw = market.close_time || market.closeTime;
                    const openPart = extractTimePart(openRaw);
                    const closePart = extractTimePart(closeRaw);

                    if (!openPart || !closePart) {
                        skipped.push(`${market.market_name}: invalid times`);
                        continue;
                    }

                    const dayConfiguration = {
                        monday: normalizeDayFlag(market.monday),
                        tuesday: normalizeDayFlag(market.tuesday),
                        wednesday: normalizeDayFlag(market.wednesday),
                        thursday: normalizeDayFlag(market.thursday),
                        friday: normalizeDayFlag(market.friday),
                        saturday: normalizeDayFlag(market.saturday),
                        sunday: normalizeDayFlag(market.sunday),
                    };

                    const marketData = {
                        sourceId: market.id,
                        name: toTitleCase(marketKey),
                        displayGroup: getDisplayGroupForName(marketKey),
                        openTime: buildTimeString(openPart),
                        closeTime: buildTimeString(closePart),
                        isStarline: market.is_starline === 1,
                        dayConfiguration,
                    };

                    await MarketFromModel.findOneAndUpdate(
                        { name: { $regex: new RegExp(`^${marketKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } },
                        marketData,
                        { upsert: true, new: true }
                    );
                    syncedCount++;
                }

                console.log(`[MarketSync] Trustope mapping API synced ${syncedCount} markets`);
                return {
                    success: true,
                    count: syncedCount,
                    source: 'trustope-mapping-api',
                    skipped,
                };
            }

            console.warn('[MarketSync] Trustope mapping API returned no schedules (empty response)');

            if (!fallbackToDefaults) {
                return {
                    success: false,
                    message: 'Trustope mapping API returned no market schedules',
                    count: 0,
                };
            }

            return this.syncFromDefaults();
        } catch (error) {
            console.error('[MarketSync] Error:', error?.response?.data || error.message);

            if (!fallbackToDefaults) {
                return { success: false, message: error.message };
            }

            return this.syncFromDefaults();
        }
    }

    /** Apply built-in Trustope-aligned defaults when mapping API has no data. */
    static async syncFromDefaults() {
        let syncedCount = 0;

        for (const marketKey of ALL_ALLOWED_MARKETS) {
            const defaults = getMarketDefaults(marketKey);
            if (!defaults) continue;

            await MarketFromModel.findOneAndUpdate(
                { name: { $regex: new RegExp(`^${marketKey.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } },
                {
                    $set: {
                        name: toTitleCase(marketKey),
                        displayGroup: getDisplayGroupForName(marketKey),
                        openTime: buildTimeString(defaults.open),
                        closeTime: buildTimeString(defaults.close),
                        dayConfiguration: buildDefaultDayConfiguration(),
                    },
                },
                { upsert: true, new: true }
            );
            syncedCount++;
        }

        console.log(`[MarketSync] Applied default schedules for ${syncedCount} markets`);
        return {
            success: true,
            count: syncedCount,
            source: 'defaults',
            message: 'Trustope mapping API had no data; applied local default schedules',
        };
    }
}

export default MarketService;
