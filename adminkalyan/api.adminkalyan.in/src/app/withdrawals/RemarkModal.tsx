"use client";

import { useState } from "react";
import { X, Loader2, Save } from "lucide-react";

interface RemarkModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (remark: string) => Promise<void>;
    action: "APPROVE" | "REJECT";
}

export default function RemarkModal({ isOpen, onClose, onSubmit, action }: RemarkModalProps) {
    const [remark, setRemark] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        await onSubmit(remark);
        setLoading(false);
        setRemark("");
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-all">
            <div className="w-full max-w-sm bg-white dark:bg-gray-800 rounded-2xl shadow-xl transform transition-all scale-100">
                <div className={`flex items-center justify-between p-6 border-b border-gray-100 dark:border-gray-700 ${action === "APPROVE" ? "bg-green-50 dark:bg-green-900/20" : "bg-red-50 dark:bg-red-900/20"
                    } rounded-t-2xl`}>
                    <h2 className={`text-xl font-semibold ${action === "APPROVE" ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"
                        }`}>
                        {action === "APPROVE" ? "Approve Request" : "Reject Request"}
                    </h2>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-500 hover:bg-white/50 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Admin Remark
                            </label>
                            <textarea
                                required
                                rows={3}
                                value={remark}
                                onChange={(e) => setRemark(e.target.value)}
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                                placeholder={`Enter reason for ${action.toLowerCase()}ing...`}
                            />
                        </div>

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
                                className={`px-4 py-2 text-sm font-medium text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 ${action === "APPROVE"
                                        ? "bg-green-600 hover:bg-green-700 focus:ring-green-500"
                                        : "bg-red-600 hover:bg-red-700 focus:ring-red-500"
                                    }`}
                            >
                                {loading ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                    <Save className="w-4 h-4" />
                                )}
                                Submit
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
