"use client";

import { useState } from "react";
import { X, Loader2, Save, Building2, Smartphone } from "lucide-react";
import { API_BASE_URL } from "@/utils/config";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";

interface AddAccountModalProps {
    isOpen: boolean;
    onClose: () => void;
    userId: string;
    onSuccess: () => void;
}

export default function AddAccountModal({ isOpen, onClose, userId, onSuccess }: AddAccountModalProps) {
    const { token } = useAuth();
    const [type, setType] = useState<"UPI" | "MOBILE">("UPI");
    const [loading, setLoading] = useState(false);

    // Form states
    const [upiId, setUpiId] = useState("");
    const [mobileNumber, setMobileNumber] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        // Construct payload based on requirements
        const payload = type === "UPI" ? {
            type,
            upiId
        } : {
            type,
            mobileNumber
        };

        try {
            const res = await fetch(`${API_BASE_URL}/wallet/bank-accounts/add/${userId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
                body: JSON.stringify(payload),
            });
            const data = await res.json();

            if (data.success) {
                toast.success(data.message || "Account added successfully");
                onSuccess();
                onClose();

                // Reset form
                setUpiId("");
                setMobileNumber("");
            } else {
                throw new Error(data.message || "Failed to add account");
            }

        } catch (error: any) {
            console.error("Error adding account:", error);
            toast.error(error.message || "Failed to add account");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-all">
            <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-xl transform transition-all scale-100">
                <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Add Detail</h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6">
                    <div className="flex gap-4 mb-6">
                        <button
                            type="button"
                            onClick={() => setType("UPI")}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors ${type === "UPI"
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                                }`}
                        >
                            <Smartphone className="w-4 h-4" />
                            UPI ID
                        </button>
                        <button
                            type="button"
                            onClick={() => setType("MOBILE")}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-colors ${type === "MOBILE"
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30"
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
                                }`}
                        >
                            <Smartphone className="w-4 h-4" />
                            Mobile Number
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {type === "UPI" ? (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    UPI ID
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={upiId}
                                    onChange={(e) => setUpiId(e.target.value)}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                    placeholder="e.g. user@upi"
                                />
                            </div>
                        ) : (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Mobile Number
                                </label>
                                <input
                                    type="tel"
                                    required
                                    value={mobileNumber}
                                    onChange={(e) => setMobileNumber(e.target.value)}
                                    maxLength={10}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                    placeholder="e.g. 9876543210"
                                />
                            </div>
                        )}

                        <div className="flex items-center justify-end gap-3 mt-6">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                            >
                                {loading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Save className="w-4 h-4" />
                                )}
                                Save
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
