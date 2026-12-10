"use client";

import { useState } from "react";
import { X, Loader2, MinusCircle, IndianRupee } from "lucide-react";
import { API_BASE_URL } from "@/utils/config";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

interface DeductMoneyModalProps {
    isOpen: boolean;
    onClose: () => void;
    userId: string;
    currentBalance?: number;
    onSuccess: () => void;
}

export default function DeductMoneyModal({ isOpen, onClose, userId, currentBalance = 0, onSuccess }: DeductMoneyModalProps) {
    const { token } = useAuth();
    const [amount, setAmount] = useState("");
    const [balanceType, setBalanceType] = useState<"ALL" | "WINNING" | "DEPOSIT">("ALL");
    const [remark, setRemark] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const numAmount = Number(amount);
        if (!amount || numAmount <= 0) {
            toast.error("Please enter a valid amount to deduct");
            return;
        }

        if (numAmount > currentBalance) {
            toast.error(`Amount exceeds user's total balance (₹${currentBalance})`);
            return;
        }

        setLoading(true);

        try {
            const res = await fetch(`${API_BASE_URL}/admin/wallet/deduct-money/${userId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
                body: JSON.stringify({
                    amount: numAmount,
                    balanceType,
                    adminRemark: remark.trim() || undefined,
                }),
            });

            const data = await res.json();

            if (data.success) {
                toast.success(data.message || "Money deducted successfully");
                onSuccess();
                onClose();
                setAmount("");
                setRemark("");
            } else {
                throw new Error(data.message || "Failed to deduct money");
            }
        } catch (error: any) {
            console.error("Error deducting money:", error);
            toast.error(error.message || "Failed to deduct money");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-all">
            <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-xl transform transition-all scale-100">
                <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Deduct Money</h2>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            Available Balance: <span className="font-semibold text-gray-900 dark:text-white">₹{currentBalance}</span>
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Amount to Deduct
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">
                                    <IndianRupee className="w-4 h-4" />
                                </span>
                                <input
                                    type="number"
                                    required
                                    min="1"
                                    max={currentBalance || undefined}
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                                    placeholder="Enter deduction amount"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Deduct From
                            </label>
                            <select
                                value={balanceType}
                                onChange={(e) => setBalanceType(e.target.value as any)}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 outline-none transition-all text-sm"
                            >
                                <option value="ALL">Auto (Winning first, then Deposit)</option>
                                <option value="WINNING">Winning Balance Only</option>
                                <option value="DEPOSIT">Deposit Balance Only</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Reason / Remark <span className="text-gray-400 text-xs">(Optional)</span>
                            </label>
                            <input
                                type="text"
                                value={remark}
                                onChange={(e) => setRemark(e.target.value)}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
                                placeholder="e.g. Penalty, Dispute adjustment"
                            />
                        </div>

                        <div className="flex items-center justify-end gap-3 mt-6">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 shadow-md shadow-red-600/20"
                            >
                                {loading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <MinusCircle className="w-4 h-4" />
                                )}
                                Deduct Money
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
