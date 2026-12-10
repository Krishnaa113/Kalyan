"use client";

import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/utils/config";
import { useAuth } from "@/context/AuthContext";
import { Loader2, RefreshCw, ChevronLeft, ChevronRight, CheckCircle, Clock, XCircle, FilterX, Edit } from "lucide-react";
import toast from "react-hot-toast";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import EditBetModal from "./EditBetModal";

interface Market {
    _id: string;
    name?: string;
    market_name?: string;
}

interface Game {
    _id: string;
    name: string;
}

interface Bet {
    _id: string;
    userId: {
        _id: string;
        mobile: string;
        name: string;
        email?: string;
    } | string;
    marketId: Market | null;
    gameId: Game | null;
    gameName: string;
    amount: number;
    status: string;
    winAmount: number;
    date: string;
    createdAt: string;
    updatedAt: string;
    betNumber?: string;
    openDigit?: string;
    closeDigit?: string;
    openjodiDigit?: string;
    closejodiDigit?: string;
    openSinglePanna?: string;
    closeSinglePanna?: string;
    openDoublePanna?: string;
    closeDoublePanna?: string;
    openTriplePanna?: string;
    closeTriplePanna?: string;
    openHalfSangam?: string;
    closeHalfSangam?: string;
    openFullSangam?: string;
    closeFullSangam?: string;
    isOpen?: boolean;
}

interface PaginationData {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

export default function BetsHistoryPage() {
    const { token } = useAuth();
    const [bets, setBets] = useState<Bet[]>([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState<PaginationData | null>(null);

    // Filters and Pagination State
    const searchParams = useSearchParams();
    const marketIdParam = searchParams.get("market_id");

    const [page, setPage] = useState(1);
    const [date, setDate] = useState<string>(new Date().toISOString().split("T")[0]);
    const [sortBy, setSortBy] = useState<string>("createdAt");
    const [sortOrder, setSortOrder] = useState<string>("desc");
    const [marketId, setMarketId] = useState<string>(marketIdParam || "");

    const [marketsList, setMarketsList] = useState<Market[]>([]);

    // Edit Bet Modal State
    const [selectedBet, setSelectedBet] = useState<Bet | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    // Fetch markets for the dropdown
    useEffect(() => {
        const fetchMarketsList = async () => {
            if (!token) return;
            try {
                const res = await fetch(`${API_BASE_URL}/markets`, {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                    },
                });
                const data = await res.json();
                if (data.success) {
                    setMarketsList(data.data || []);
                }
            } catch (error) {
                console.error("Error fetching markets for filter:", error);
            }
        };
        fetchMarketsList();
    }, [token]);

    // Handle initial marketParam config if changed
    useEffect(() => {
        if (marketIdParam) {
            setMarketId(marketIdParam);
        }
    }, [marketIdParam]);

    const fetchBets = async (pageNum = 1) => {
        setLoading(true);
        try {
            let url = `${API_BASE_URL}/bets/history?page=${pageNum}&sortBy=${sortBy}&sortOrder=${sortOrder}`;
            if (date) {
                url += `&date=${date}`;
            }
            if (marketId) {
                url += `&marketId=${marketId}`;
            }

            const res = await fetch(url, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
            });
            const data = await res.json();

            if (data.success) {
                setBets(data.data || []);
                setPagination(data.pagination);
                setPage(data.pagination?.page || 1);
            } else {
                toast.error(data.message || "Failed to fetch bets history");
            }
        } catch (error) {
            console.error("Error fetching bets:", error);
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    // Refetch when token or filters change
    useEffect(() => {
        if (token) {
            // we create a small delay (debounce) or just fetch immediately. Immediately is fine as long as state updates are batched/managed.
            const timeoutId = setTimeout(() => fetchBets(page), 100);
            return () => clearTimeout(timeoutId);
        }
    }, [token, page, date, sortBy, sortOrder, marketId]);

    const handlePageChange = (newPage: number) => {
        if (newPage > 0 && newPage <= (pagination?.totalPages || 1)) {
            setPage(newPage);
        }
    };

    const handleClearFilters = () => {
        setDate("");
        setSortBy("createdAt");
        setSortOrder("desc");
        setMarketId("");
        setPage(1);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            hour12: true
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "WIN":
                return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"><CheckCircle className="w-3 h-3" /> Win</span>;
            case "PENDING":
                return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"><Clock className="w-3 h-3" /> Pending</span>;
            case "LOSS":
                return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"><XCircle className="w-3 h-3" /> Loss</span>;
            default:
                return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">{status}</span>;
        }
    };

    const renderBetDetails = (bet: Bet) => {
        const details = [];
        if (bet.betNumber) details.push(`Number: ${bet.betNumber}`);
        if (bet.openDigit) details.push(`Open Digit: ${bet.openDigit}`);
        if (bet.closeDigit) details.push(`Close Digit: ${bet.closeDigit}`);
        if (bet.openjodiDigit) details.push(`Open Jodi: ${bet.openjodiDigit}`);
        if (bet.closejodiDigit) details.push(`Close Jodi: ${bet.closejodiDigit}`);
        if (bet.openSinglePanna) details.push(`Open SP: ${bet.openSinglePanna}`);
        if (bet.closeSinglePanna) details.push(`Close SP: ${bet.closeSinglePanna}`);
        if (bet.openDoublePanna) details.push(`Open DP: ${bet.openDoublePanna}`);
        if (bet.closeDoublePanna) details.push(`Close DP: ${bet.closeDoublePanna}`);
        if (bet.openTriplePanna) details.push(`Open TP: ${bet.openTriplePanna}`);
        if (bet.closeTriplePanna) details.push(`Close TP: ${bet.closeTriplePanna}`);
        if (bet.openHalfSangam) details.push(`Open HS: ${bet.openHalfSangam}`);
        if (bet.closeHalfSangam) details.push(`Close HS: ${bet.closeHalfSangam}`);
        if (bet.openFullSangam) details.push(`Open FS: ${bet.openFullSangam}`);
        if (bet.closeFullSangam) details.push(`Close FS: ${bet.closeFullSangam}`);

        if (details.length === 0) return <span className="text-gray-400">-</span>;

        return (
            <div className="flex flex-wrap gap-1 mt-1">
                {details.map((detail, idx) => (
                    <span key={idx} className="inline-block px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] rounded border border-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-300 dark:border-indigo-800">
                        {detail}
                    </span>
                ))}
            </div>
        );
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bet History</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">View and filter bets placed by users</p>
                </div>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex flex-col sm:flex-row gap-3">
                        {/* Date Filter */}
                        <div className="relative">
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => {
                                    setDate(e.target.value);
                                    setPage(1);
                                }}
                                className="block w-full sm:w-auto px-3 py-2 text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none"
                            />
                        </div>

                        {/* Market Filter */}
                        <div className="relative">
                            <select
                                value={marketId}
                                onChange={(e) => {
                                    setMarketId(e.target.value);
                                    setPage(1);
                                }}
                                className="block w-full sm:w-auto px-3 py-2 pr-8 text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none cursor-pointer appearance-none min-w-[150px]"
                            >
                                <option value="">All Markets</option>
                                {marketsList.map((market) => (
                                    <option key={market._id} value={market._id}>
                                        {market.market_name || market.name}
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                                <ChevronRight className="h-4 w-4 rotate-90" />
                            </div>
                        </div>

                        {/* Sort By Filter */}
                        <div className="relative">
                            <select
                                value={sortBy}
                                onChange={(e) => {
                                    setSortBy(e.target.value);
                                    setPage(1);
                                }}
                                className="block w-full sm:w-auto px-3 py-2 pr-8 text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none cursor-pointer appearance-none"
                            >
                                <option value="createdAt">Sort by Date</option>
                                <option value="amount">Sort by Amount</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                                <ChevronRight className="h-4 w-4 rotate-90" />
                            </div>
                        </div>

                        {/* Sort Order Filter */}
                        <div className="relative">
                            <select
                                value={sortOrder}
                                onChange={(e) => {
                                    setSortOrder(e.target.value);
                                    setPage(1);
                                }}
                                className="block w-full sm:w-auto px-3 py-2 pr-8 text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none cursor-pointer appearance-none"
                            >
                                <option value="desc">Descending</option>
                                <option value="asc">Ascending</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
                                <ChevronRight className="h-4 w-4 rotate-90" />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 ml-auto lg:ml-0">
                        <button
                            onClick={handleClearFilters}
                            title="Clear Filters"
                            className="p-2 text-gray-500 bg-gray-100 rounded-lg hover:bg-gray-200 hover:text-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200 transition-colors"
                        >
                            <FilterX className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => fetchBets(page)}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 transition-colors dark:bg-indigo-900/20 dark:text-indigo-400 dark:hover:bg-indigo-900/40"
                        >
                            <RefreshCw className="w-4 h-4" />
                            <span className="hidden sm:inline">Refresh</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-900/50">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    User & Date
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Market & Game
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Bet Details
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Amount
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Win Amt
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Status
                                </th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="py-10 text-center">
                                        <div className="flex justify-center">
                                            <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
                                        </div>
                                    </td>
                                </tr>
                            ) : bets.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-10 text-center text-gray-500 dark:text-gray-400">
                                        No bets found for the selected filters
                                    </td>
                                </tr>
                            ) : (
                                bets.map((bet) => (
                                    <tr key={bet._id} className="group transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/50">
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <div className="text-sm font-medium mb-1">
                                                {typeof bet.userId === 'object' && bet.userId !== null ? (
                                                    <div className="flex flex-col">
                                                        <Link href={`/users/${bet.userId._id}`} className="text-indigo-600 dark:text-indigo-400 hover:underline">
                                                            {bet.userId.name || "Unknown User"}
                                                        </Link>
                                                        <span className="text-xs text-gray-500 font-normal">{bet.userId.mobile}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-gray-900 dark:text-white">User: {String(bet.userId || '').slice(-6).toUpperCase()}</span>
                                                )}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                {formatDate(bet.createdAt)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-bold text-gray-900 dark:text-white uppercase">
                                                {bet.marketId?.name || "Unknown Market"}
                                            </div>
                                            <div className="text-xs font-medium text-indigo-600 dark:text-indigo-400 mt-1">
                                                {bet.gameName}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 min-w-[200px]">
                                            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                                Date: {bet.date}
                                            </div>
                                            {renderBetDetails(bet)}
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <span className="text-sm font-bold text-gray-900 dark:text-white">
                                                ₹{bet.amount}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4">
                                            <span className={`text-sm font-bold ${bet.winAmount > 0 ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-gray-400"}`}>
                                                ₹{bet.winAmount}
                                            </span>
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4">
                                            {getStatusBadge(bet.status)}
                                        </td>
                                        <td className="whitespace-nowrap px-6 py-4 text-right">
                                            <button
                                                onClick={() => {
                                                    setSelectedBet(bet);
                                                    setIsEditModalOpen(true);
                                                }}
                                                className="p-2 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-900/20 rounded-lg transition-colors inline-flex items-center gap-1 font-medium text-xs"
                                                title="Edit Bet Amount / Number"
                                            >
                                                <Edit className="w-4 h-4" />
                                                <span>Edit</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-gray-200 bg-white px-4 py-3 dark:border-gray-700 dark:bg-gray-800 sm:px-6">
                        <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                    Showing <span className="font-medium">{(pagination.page - 1) * pagination.limit + 1}</span> to <span className="font-medium">{Math.min(pagination.page * pagination.limit, pagination.total)}</span> of <span className="font-medium">{pagination.total}</span> results
                                </p>
                            </div>
                            <div>
                                <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                                    <button
                                        onClick={() => handlePageChange(page - 1)}
                                        disabled={page === 1}
                                        className="relative inline-flex items-center rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 dark:ring-gray-600 dark:hover:bg-gray-700"
                                    >
                                        <span className="sr-only">Previous</span>
                                        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                    <span className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 focus:outline-offset-0 dark:text-white dark:ring-gray-600">
                                        Page {pagination.page} of {pagination.totalPages}
                                    </span>
                                    <button
                                        onClick={() => handlePageChange(page + 1)}
                                        disabled={page === pagination.totalPages}
                                        className="relative inline-flex items-center rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50 dark:ring-gray-600 dark:hover:bg-gray-700"
                                    >
                                        <span className="sr-only">Next</span>
                                        <ChevronRight className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            <EditBetModal
                isOpen={isEditModalOpen}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedBet(null);
                }}
                bet={selectedBet}
                onSuccess={() => fetchBets(page)}
            />
        </div>
    );
}
