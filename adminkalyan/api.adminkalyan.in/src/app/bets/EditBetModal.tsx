"use client";

import { useState, useEffect } from "react";
import { X, Loader2, RefreshCw, AlertTriangle } from "lucide-react";
import { API_BASE_URL } from "@/utils/config";
import { useAuth } from "@/context/AuthContext";
import toast from "react-hot-toast";

interface Bet {
    _id: string;
    gameName: string;
    amount: number;
    status: string;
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
    date: string;
    winAmount?: number;
}

interface EditBetModalProps {
    isOpen: boolean;
    onClose: () => void;
    bet: Bet | null;
    onSuccess: () => void;
}

const getStatusColor = (status: string) => {
    switch (status) {
        case "WIN": return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
        case "LOSS": return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
        case "PENDING": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
        default: return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300";
    }
};

const getCurrentBetNumber = (bet: Bet): string => {
    return bet.betNumber
        || bet.openjodiDigit || bet.closejodiDigit
        || bet.openDigit || bet.closeDigit
        || bet.openSinglePanna || bet.closeSinglePanna
        || bet.openDoublePanna || bet.closeDoublePanna
        || bet.openTriplePanna || bet.closeTriplePanna
        || (bet.openFullSangam && bet.closeFullSangam ? `${bet.openFullSangam}-${bet.closeFullSangam}` : "")
        || bet.openHalfSangam || bet.closeHalfSangam
        || "";
};

export default function EditBetModal({ isOpen, onClose, bet, onSuccess }: EditBetModalProps) {
    const { token } = useAuth();
    const [newAmount, setNewAmount] = useState("");
    const [newBetNumber, setNewBetNumber] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && bet) {
            setNewAmount(String(bet.amount || ""));
            setNewBetNumber(getCurrentBetNumber(bet));
        }
    }, [isOpen, bet]);

    if (!isOpen || !bet) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const payload: Record<string, unknown> = {};

        if (newAmount && Number(newAmount) !== bet.amount) {
            if (Number(newAmount) < 10) {
                toast.error("Minimum bet amount is ₹10");
                return;
            }
            payload.amount = Number(newAmount);
        }

        const originalBetNumber = getCurrentBetNumber(bet);
        if (newBetNumber !== undefined && newBetNumber.trim() !== originalBetNumber) {
            payload.betNumber = newBetNumber.trim();
        }

        if (Object.keys(payload).length === 0) {
            toast.error("No changes made");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/admin/bets/${bet._id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (data.success) {
                toast.success(data.message || "Bet updated successfully");
                onSuccess();
                onClose();
            } else {
                toast.error(data.message || "Failed to update bet");
            }
        } catch (error) {
            console.error("Error updating bet:", error);
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const currentBetNumber = getCurrentBetNumber(bet);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-700">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Edit User Bet</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            Modifies bet amount / number and recalculates win or loss
                        </p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="px-5 pt-4 pb-2">
                    <div className="flex flex-wrap gap-2 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-xl text-xs">
                        <span className="font-semibold text-gray-900 dark:text-white">{bet.gameName}</span>
                        <span className="text-gray-500">{bet.date}</span>
                        <span className={`px-2 py-0.5 rounded-full font-medium ${getStatusColor(bet.status)}`}>
                            {bet.status}
                        </span>
                    </div>

                    {(bet.status === "WIN" || bet.status === "LOSS") && (
                        <div className="flex items-start gap-2 mt-3 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-xl">
                            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
                            <p className="text-xs text-amber-700 dark:text-amber-400">
                                This bet is already settled ({bet.status}). Editing will reset and recalculate against market result
                                {bet.status === "WIN" ? `, reversing previous ₹${bet.winAmount || 0} winning credit` : ""}.
                            </p>
                        </div>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            Bet Amount <span className="text-gray-400 text-xs">(current: ₹{bet.amount})</span>
                        </label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">₹</span>
                            <input
                                type="number"
                                min="10"
                                value={newAmount}
                                onChange={(e) => setNewAmount(e.target.value)}
                                className="w-full pl-8 pr-4 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                                placeholder="Enter new amount"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            Bet Number <span className="text-gray-400 text-xs">(current: {currentBetNumber || "—"})</span>
                        </label>
                        <input
                            type="text"
                            value={newBetNumber}
                            onChange={(e) => setNewBetNumber(e.target.value)}
                            className="w-full px-4 py-2.5 text-sm border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                            placeholder="e.g. 5, 42, 123, 456-789"
                        />
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            Enter single digit, jodi digit, or pana depending on game type
                        </p>
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 shadow-md shadow-indigo-600/20"
                        >
                            {loading ? (
                                <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                            ) : (
                                <><RefreshCw className="w-4 h-4" /> Update & Recalculate</>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
