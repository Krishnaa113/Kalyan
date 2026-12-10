"use client";

import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/utils/config";
import { useAuth } from "@/context/AuthContext";
import { Loader2, RefreshCw, Calendar, Trophy, ChevronRightIcon, Search, CalendarDays, PlusCircle } from "lucide-react";
import toast from "react-hot-toast";
import ManualDeclareModal from "./ManualDeclareModal";

interface Market {
    _id: string;
    name: string;
    market_name?: string;
    displayGroup?: string;
}

interface Result {
    _id: string;
    marketId: Market;
    date: string;
    openResult: string;
    closeResult: string;
    jodiResult: string;
    doublePana: string;
    fullSangam: string;
    halfSangam: string;
    jodiDigit: string;
    singleDigit: string;
    singlePana: string;
    triplePana: string;
}

export default function ResultsPage() {
    const { token } = useAuth();
    const [results, setResults] = useState<Result[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0]);
    const [marketId, setMarketId] = useState<string>("");
    const [marketsList, setMarketsList] = useState<Market[]>([]);
    
    // Modal State
    const [isDeclareModalOpen, setIsDeclareModalOpen] = useState(false);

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

    const fetchResults = async () => {
        setLoading(true);
        try {
            let url = `${API_BASE_URL}/results?date=${selectedDate}`;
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
                setResults(data.data || []);
            } else {
                toast.error(data.message || "Failed to fetch results");
            }
        } catch (error) {
            console.error("Error fetching results:", error);
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchResults();
        }
    }, [token, selectedDate, marketId]);

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedDate(e.target.value);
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
        <div className="space-y-8 min-h-screen pb-10">
            {/* Header Section */}
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all">
                <div className="space-y-1">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl">
                            <Trophy className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">
                            Game Results
                        </h1>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 pl-14">
                        View and manage daily market results easily.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                    <div className="flex gap-3 w-full sm:w-auto">
                        <div className="relative group w-full sm:w-auto">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <CalendarDays className="h-5 w-5 text-gray-400 group-hover:text-indigo-500 transition-colors" />
                            </div>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={handleDateChange}
                                className="block w-full pl-10 pr-4 py-2.5 text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none"
                            />
                        </div>

                        {/* Market Filter */}
                        <div className="relative w-full sm:w-auto">
                            <select
                                value={marketId}
                                onChange={(e) => setMarketId(e.target.value)}
                                className="block w-full sm:w-auto px-4 py-2.5 pr-8 text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all outline-none cursor-pointer appearance-none min-w-[160px]"
                            >
                                <option value="">All Markets</option>
                                {marketsList.map((market: any) => (
                                    <option key={market._id} value={market._id}>
                                        {market.market_name || market.name}
                                    </option>
                                ))}
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                                <ChevronRightIcon className="h-4 w-4 rotate-90" />
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={() => setIsDeclareModalOpen(true)}
                        className="flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-green-600 rounded-xl hover:bg-green-700 shadow-md shadow-green-600/20 transition-all"
                    >
                        <PlusCircle className="w-4 h-4" />
                        <span className="hidden sm:inline">Declare Result</span>
                    </button>

                    <button
                        onClick={() => fetchResults()}
                        disabled={loading}
                        className="flex w-full sm:w-auto items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        <span className="hidden sm:inline">Refresh</span>
                    </button>
                </div>
            </div>

            {/* Results Grid */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <Loader2 className="h-10 w-10 animate-spin text-indigo-500 mb-4" />
                    <p className="text-gray-500 dark:text-gray-400 font-medium">Fetching stunning results...</p>
                </div>
            ) : results.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 shadow-sm">
                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-full mb-4">
                        <Search className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Results Found</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-center max-w-sm">
                        There are no game results available for {new Date(selectedDate).toLocaleDateString('en-US', { dateStyle: 'long' })}. Try selecting another date.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {results.map((result) => (
                        <div
                            key={result._id}
                            className="group relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                        >
                            {/* Card Decorative Banner */}
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-80 group-hover:opacity-100 transition-opacity" />

                            <div className="p-6">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="space-y-1">
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white uppercase tracking-wider">
                                            {result.marketId?.name || "Unknown Market"}
                                        </h3>
                                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-medium w-fit ${groupBadgeClass(result.marketId?.displayGroup)}`}>
                                            {groupLabel(result.marketId?.displayGroup)}
                                        </span>
                                        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                                            <Calendar className="w-3.5 h-3.5 mr-1.5" />
                                            {new Date(result.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                                        </div>
                                    </div>
                                    <div className="bg-indigo-50 dark:bg-indigo-900/30 px-3 py-1 rounded-full border border-indigo-100 dark:border-indigo-800/50">
                                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Declared</span>
                                    </div>
                                </div>

                                {/* Additional details grid */}
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl flex flex-col justify-center border border-gray-50 dark:border-gray-800">
                                        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">Single Digit</span>
                                        <span className="font-bold text-gray-900 dark:text-white break-words">{result.singleDigit || '-'}</span>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl flex flex-col justify-center border border-gray-50 dark:border-gray-800">
                                        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">Jodi Digit</span>
                                        <span className="font-bold text-gray-900 dark:text-white break-words">{result.jodiDigit || '-'}</span>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl flex flex-col justify-center border border-gray-50 dark:border-gray-800">
                                        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">Single Pana</span>
                                        <span className="font-bold text-gray-900 dark:text-white break-words">{result.singlePana || '-'}</span>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl flex flex-col justify-center border border-gray-50 dark:border-gray-800">
                                        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">Double Pana</span>
                                        <span className="font-bold text-gray-900 dark:text-white break-words">{result.doublePana || '-'}</span>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl flex flex-col justify-center border border-gray-50 dark:border-gray-800">
                                        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">Triple Pana</span>
                                        <span className="font-bold text-gray-900 dark:text-white break-words">{result.triplePana || '-'}</span>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl flex flex-col justify-center border border-gray-50 dark:border-gray-800">
                                        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">Half Sangam</span>
                                        <span className="font-bold text-gray-900 dark:text-white break-words">{result.halfSangam || '-'}</span>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl flex flex-col justify-center border border-gray-50 dark:border-gray-800 col-span-2">
                                        <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">Full Sangam</span>
                                        <span className="font-bold text-gray-900 dark:text-white break-words">{result.fullSangam || '-'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <ManualDeclareModal
                isOpen={isDeclareModalOpen}
                onClose={() => setIsDeclareModalOpen(false)}
                marketsList={marketsList}
                onSuccess={fetchResults}
                defaultDate={selectedDate}
            />
        </div>
    );
}
