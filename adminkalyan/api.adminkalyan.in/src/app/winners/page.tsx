"use client";

import { useState, useEffect } from "react";
import { API_BASE_URL } from "@/utils/config";
import { resolveImageUrl } from "@/utils/imageUtils";
import { useAuth } from "@/context/AuthContext";
import { Loader2, RefreshCw, CalendarDays, Trophy, Search, ChevronRightIcon } from "lucide-react";
import toast from "react-hot-toast";
import Image from "next/image";

interface Winner {
    _id: string;
    userId: {
        _id: string;
        email: string;
        name: string;
        image?: string;
    };
    marketId: {
        _id: string;
        name: string;
    } | null;
    gameId: {
        _id: string;
        name: string;
    };
    gameName: string;
    betNumber: string;
    amount: number;
    status: string;
    winAmount: number;
    date: string;
    isOpen: boolean;
    createdAt: string;
}

export default function WinnersPage() {
    const { token } = useAuth();
    const [winners, setWinners] = useState<Winner[]>([]);
    const [loading, setLoading] = useState(true);
    // Default to today
    const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0]);

    const fetchWinners = async (date: string) => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/admin/bets/winners?date=${date}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
            });
            const data = await res.json();

            if (data.success) {
                setWinners(data.data || []);
            } else {
                toast.error(data.message || "Failed to fetch winners");
            }
        } catch (error) {
            console.error("Error fetching winners:", error);
            toast.error("Something went wrong while fetching winners");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchWinners(selectedDate);
        }
    }, [token, selectedDate]);

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedDate(e.target.value);
    };

    return (
        <div className="space-y-8 min-h-screen pb-10">
            {/* Header Section */}
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 transition-all">
                <div className="space-y-1">
                    <div className="flex items-center gap-3">
                        <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl">
                            <Trophy className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                        </div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-600 to-orange-600 dark:from-yellow-400 dark:to-orange-400">
                            Winners List
                        </h1>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 pl-14">
                        View all the winning bets for the selected date.
                    </p>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative group">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <CalendarDays className="h-5 w-5 text-gray-400 group-hover:text-yellow-500 transition-colors" />
                        </div>
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={handleDateChange}
                            className="block w-full pl-10 pr-4 py-2.5 text-sm font-medium border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-yellow-500/50 focus:border-yellow-500 transition-all outline-none"
                        />
                    </div>
                    <button
                        onClick={() => fetchWinners(selectedDate)}
                        disabled={loading}
                        className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-yellow-600 rounded-xl hover:bg-yellow-700 shadow-md shadow-yellow-600/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                        <span className="hidden sm:inline">Refresh</span>
                    </button>
                </div>
            </div>

            {/* Winners Content */}
            {loading ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                    <Loader2 className="h-10 w-10 animate-spin text-yellow-500 mb-4" />
                    <p className="text-gray-500 dark:text-gray-400 font-medium">Fetching lucky winners...</p>
                </div>
            ) : winners.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-24 bg-white dark:bg-gray-800 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 shadow-sm">
                    <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-full mb-4">
                        <Search className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No Winners Found</h3>
                    <p className="text-gray-500 dark:text-gray-400 text-center max-w-sm">
                        No winning bets have been recorded for {new Date(selectedDate).toLocaleDateString('en-US', { dateStyle: 'long' })}.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {winners.map((winner) => (
                        <div
                            key={winner._id}
                            className="group relative overflow-hidden bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                        >
                            {/* Card Decorative Banner */}
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 opacity-80 group-hover:opacity-100 transition-opacity" />

                            <div className="p-6">
                                {/* User Info Header */}
                                <div className="flex items-center gap-4 mb-5 pb-5 border-b border-gray-100 dark:border-gray-700/50">
                                    <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30 flex items-center justify-center border border-yellow-200 dark:border-yellow-800/50 overflow-hidden shrink-0">
                                        {winner.userId.image ? (
                                            <img
                                                src={resolveImageUrl(winner.userId.image)}
                                                alt={winner.userId.name}
                                                className="h-full w-full object-cover"
                                                onError={(e) => {
                                                    const target = e.currentTarget as HTMLImageElement;
                                                    // Prevent infinite loop if fallback also fails
                                                    if (!target.src.includes('ui-avatars.com')) {
                                                        target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(winner.userId.name)}&background=random`;
                                                    }
                                                }}
                                            />
                                        ) : (
                                            <span className="text-lg font-bold text-yellow-700 dark:text-yellow-500">
                                                {winner.userId.name.charAt(0).toUpperCase()}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">
                                            {winner.userId.name}
                                        </h3>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                                            {winner.userId.email}
                                        </p>
                                    </div>
                                    <div className="bg-green-50 dark:bg-green-900/30 px-3 py-1 rounded-full border border-green-100 dark:border-green-800/50 shrink-0">
                                        <span className="text-xs font-bold text-green-600 dark:text-green-400">WINNER</span>
                                    </div>
                                </div>

                                {/* Bet Details */}
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-700/50">
                                        <div className="text-left">
                                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Market</p>
                                            <p className="text-sm font-bold text-gray-900 dark:text-white">
                                                {winner.marketId?.name || "N/A"}
                                            </p>
                                        </div>
                                        <div className="h-8 w-px bg-gray-200 dark:bg-gray-700"></div>
                                        <div className="text-right">
                                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Game</p>
                                            <p className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                                                {winner.gameName || winner.gameId?.name || "Unknown"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-xl border border-orange-100 dark:border-orange-900/30 flex flex-col justify-center">
                                            <span className="text-xs text-orange-600 dark:text-orange-400 font-medium mb-1">Bet Number</span>
                                            <span className="text-xl font-black text-orange-700 dark:text-orange-300">{winner.betNumber}</span>
                                        </div>
                                        <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-xl border border-gray-100 dark:border-gray-700/50 flex flex-col justify-center">
                                            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">Bet Amount</span>
                                            <span className="text-lg font-bold text-gray-900 dark:text-white">₹{winner.amount}</span>
                                        </div>
                                    </div>

                                    <div className="mt-4 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800/30 flex justify-between items-center">
                                        <span className="text-sm font-bold text-yellow-800 dark:text-yellow-500">Won Amount</span>
                                        <span className="text-xl font-black text-yellow-600 dark:text-yellow-400">₹{winner.winAmount}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
