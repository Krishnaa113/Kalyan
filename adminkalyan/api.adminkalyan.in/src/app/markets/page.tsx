"use client";

import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/utils/config";
import { useAuth } from "@/context/AuthContext";
import { Search, Loader2, RefreshCw, Layers, Eye, Edit } from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import EditMarketModal from "./EditMarketModal";

interface Market {
    _id: string;
    market_name: string;
    is_starline: number;
    display_group?: string;
    open_time: string;
    close_time: string;
    open_time_ist?: string;
    close_time_ist?: string;
    is_open_now?: boolean;
    is_closed?: boolean;
    close_next_day: number;
    monday: number;
    tuesday: number;
    wednesday: number;
    thursday: number;
    friday: number;
    saturday: number;
    sunday: number;
    type: string;
    games_allowed?: string[];
    created_at: string;
    updated_at: string;
    status?: boolean;
}

export default function MarketsPage() {
    const { token } = useAuth();
    const [markets, setMarkets] = useState<Market[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [syncingTimes, setSyncingTimes] = useState(false);
    const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());

    // Edit Modal State
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [selectedMarket, setSelectedMarket] = useState<Market | null>(null);

    const fetchMarkets = async (options?: { silent?: boolean }) => {
        const silent = options?.silent === true;
        if (silent) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }
        try {
            const res = await fetch(`${API_BASE_URL}/admin/markets/all`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
            });
            const data = await res.json();

            if (data.success) {
                setMarkets(data.data || []);
            } else {
                toast.error(data.message || "Failed to fetch markets");
            }
        } catch (error) {
            console.error("Error fetching markets:", error);
            toast.error("Something went wrong");
        } finally {
            if (silent) {
                setRefreshing(false);
            } else {
                setLoading(false);
            }
        }
    };

    useEffect(() => {
        if (token) fetchMarkets();
    }, [token]);

    const formatTime = (dateString: string) => {
        if (!dateString) return "--";
        const str = String(dateString).trim();
        const timePart = str.includes(" ") ? str.split(" ")[1] : str;
        if (/^\d{1,2}:\d{2}/.test(timePart)) {
            const [h, m] = timePart.split(":").map((p) => parseInt(p, 10));
            if (!Number.isNaN(h) && !Number.isNaN(m)) {
                const period = h >= 12 ? "PM" : "AM";
                const hour12 = h % 12 || 12;
                return `${String(hour12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
            }
        }
        return new Date(dateString).toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
        });
    };

    const toggleMarketStatus = async (marketId: string, currentStatus: boolean | undefined) => {
        const newStatus = !currentStatus;

        setMarkets((prev) =>
            prev.map((m) => (m._id === marketId ? { ...m, status: newStatus } : m)),
        );
        setTogglingIds((prev) => new Set(prev).add(marketId));

        try {
            const res = await fetch(`${API_BASE_URL}/admin/update-market/${marketId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
                body: JSON.stringify({ status: newStatus }),
            });
            const data = await res.json();

            if (!data.success) {
                setMarkets((prev) =>
                    prev.map((m) => (m._id === marketId ? { ...m, status: currentStatus } : m)),
                );
                toast.error(data.message || "Failed to update market status");
            }
        } catch (error) {
            setMarkets((prev) =>
                prev.map((m) => (m._id === marketId ? { ...m, status: currentStatus } : m)),
            );
            console.error("Error updating market status:", error);
            toast.error("Something went wrong while updating status");
        } finally {
            setTogglingIds((prev) => {
                const next = new Set(prev);
                next.delete(marketId);
                return next;
            });
        }
    };

    const syncMarketGroups = async () => {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/markets/sync-groups`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
            });
            const data = await res.json();
            if (data.success) {
                toast.success(data.message || "Markets synced successfully");
                fetchMarkets({ silent: true });
            } else {
                toast.error(data.message || "Failed to sync markets");
            }
        } catch (error) {
            console.error("Error syncing markets:", error);
            toast.error("Something went wrong while syncing");
        }
    };

    const syncDeclareTimes = async () => {
        setSyncingTimes(true);
        try {
            const res = await fetch(`${API_BASE_URL}/admin/markets/sync-times`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
                body: JSON.stringify({ force: true }),
            });
            const data = await res.json();
            if (data.success) {
                toast.success(data.message || "Declare times synced successfully");
                fetchMarkets({ silent: true });
            } else {
                toast.error(data.message || "Failed to sync declare times");
            }
        } catch (error) {
            console.error("Error syncing declare times:", error);
            toast.error("Something went wrong while syncing times");
        } finally {
            setSyncingTimes(false);
        }
    };

    const groupLabel = (group?: string) => {
        if (group === "disawar") return "Disawar";
        if (group === "starline") return "Starline";
        return "Home";
    };

    const groupBadgeClass = (group?: string) => {
        if (group === "disawar") return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";
        if (group === "starline") return "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400";
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Markets</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Open/close times are result declare times. Sync defaults or edit per market.
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={syncDeclareTimes}
                        disabled={syncingTimes}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-60"
                    >
                        {syncingTimes ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                        Sync Declare Times
                    </button>
                    <button
                        onClick={syncMarketGroups}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                        <Layers className="w-4 h-4" />
                        Sync Market Groups
                    </button>
                    <button
                        onClick={() => fetchMarkets({ silent: true })}
                        disabled={refreshing}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors dark:bg-indigo-900/20 dark:text-indigo-400 dark:hover:bg-indigo-900/40 disabled:opacity-60"
                    >
                        {refreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                        Refresh
                    </button>
                </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-900/50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Market Name
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Screen
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Open Time
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Close Time
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Status & Active
                                </th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="py-10 text-center">
                                        <div className="flex justify-center">
                                            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
                                        </div>
                                    </td>
                                </tr>
                            ) : markets.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-10 text-center text-gray-500 dark:text-gray-400">
                                        No markets found
                                    </td>
                                </tr>
                            ) : (
                                markets.map((market) => {
                                    const isOpen = market.is_open_now === true;
                                    const isToggling = togglingIds.has(market._id);
                                    const openTimeDisplay = market.open_time_ist || market.open_time;
                                    const closeTimeDisplay = market.close_time_ist || market.close_time;
                                    return (
                                        <tr key={market._id} className="group transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg text-indigo-600 dark:text-indigo-400">
                                                        <Layers className="w-5 h-5" />
                                                    </div>
                                                    <span className="font-semibold text-gray-900 dark:text-white">
                                                        {market.market_name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${groupBadgeClass(market.display_group)}`}>
                                                    {groupLabel(market.display_group)}
                                                </span>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                                {formatTime(openTimeDisplay)}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                                                {formatTime(closeTimeDisplay)}
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4">
                                                <div className="flex flex-col gap-2">
                                                    <span className={`inline-flex items-center gap-1.5 w-fit px-2.5 py-1 rounded-full text-xs font-medium ${isOpen
                                                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                                        : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                                                        }`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? "bg-green-500" : "bg-red-500"}`}></span>
                                                        {isOpen ? "Market Open" : "Market Closed"}
                                                    </span>
                                                    {market.is_closed && (
                                                        <span className="text-xs text-amber-600 dark:text-amber-400">
                                                            Manually closed today
                                                        </span>
                                                    )}
                                                    {!market.status && (
                                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                                            Inactive in admin
                                                        </span>
                                                    )}
                                                    <label className={`inline-flex items-center w-fit mt-1 ${isToggling ? "cursor-wait opacity-70" : "cursor-pointer"}`}>
                                                        <input 
                                                            type="checkbox" 
                                                            className="sr-only peer"
                                                            checked={market.status ?? false}
                                                            disabled={isToggling}
                                                            onChange={() => toggleMarketStatus(market._id, market.status)}
                                                        />
                                                        <div className="relative w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                                                        <span className="ms-2 text-xs font-medium text-gray-900 dark:text-gray-300">
                                                            {market.status ? "Active" : "Inactive"}
                                                        </span>
                                                    </label>
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-6 py-4 text-right text-sm">
                                                <div className="flex items-center justify-end gap-3">
                                                    <Link
                                                        href={`/bets?market_id=${market._id}`}
                                                        className="p-2 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-900/20 rounded-lg transition-colors flex items-center gap-1 font-medium"
                                                        title="View Bets"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        <span>View Bet</span>
                                                    </Link>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedMarket(market);
                                                            setIsEditModalOpen(true);
                                                        }}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20 rounded-lg transition-colors flex items-center gap-1 font-medium"
                                                        title="Edit Market"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                        <span>Edit</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <EditMarketModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                market={selectedMarket}
                onUpdate={() => fetchMarkets({ silent: true })}
            />
        </div>
    );
}
