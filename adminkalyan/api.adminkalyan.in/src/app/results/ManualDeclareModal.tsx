"use client";

import { useState } from "react";
import { X, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { API_BASE_URL } from "@/utils/config";
import { useAuth } from "@/context/AuthContext";

interface ManualDeclareModalProps {
    isOpen: boolean;
    onClose: () => void;
    marketsList: { _id: string; name: string; market_name?: string }[];
    onSuccess: () => void;
    defaultDate: string;
}

export default function ManualDeclareModal({ isOpen, onClose, marketsList, onSuccess, defaultDate }: ManualDeclareModalProps) {
    const { token } = useAuth();
    const [loading, setLoading] = useState(false);

    const [formParams, setFormParams] = useState({
        marketId: "",
        date: defaultDate,
        singleDigitAndar: "",
        singleDigitBahar: "",
        jodiDigit: "",
        singlePana: "",
        doublePana: "",
        triplePana: "",
        halfSangam: "",
        fullSangam: ""
    });

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormParams({ ...formParams, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!formParams.marketId) return toast.error("Please select a market");
        if (!formParams.date) return toast.error("Please select a date");
        const hasSingleDigit = !!(formParams.singleDigitAndar && formParams.singleDigitBahar);
        const hasJodiDigit = !!formParams.jodiDigit;
        const hasOtherFields = !!(
            formParams.singlePana ||
            formParams.doublePana ||
            formParams.triplePana ||
            formParams.halfSangam ||
            formParams.fullSangam
        );

        if (!hasSingleDigit && !hasJodiDigit && !hasOtherFields) {
            return toast.error("Please enter at least one result field");
        }

        setLoading(true);
        try {
            const payload = {
                marketId: formParams.marketId,
                date: formParams.date,
                singleDigit: hasSingleDigit ? `${formParams.singleDigitAndar}-${formParams.singleDigitBahar}` : undefined,
                jodiDigit: formParams.jodiDigit || undefined,
                singlePana: formParams.singlePana || undefined,
                doublePana: formParams.doublePana || undefined,
                triplePana: formParams.triplePana || undefined,
                halfSangam: formParams.halfSangam || undefined,
                fullSangam: formParams.fullSangam || undefined
            };
            
            console.log("Declare Result API Payload:", payload);

            const res = await fetch(`${API_BASE_URL}/admin/results/manual-declare`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });
            
            const data = await res.json();
            if (data.success) {
                toast.success(data.message || "Result declared successfully");
                onSuccess();
                onClose();
                // Reset form
                setFormParams({
                    marketId: "",
                    date: defaultDate,
                    singleDigitAndar: "",
                    singleDigitBahar: "",
                    jodiDigit: "",
                    singlePana: "",
                    doublePana: "",
                    triplePana: "",
                    halfSangam: "",
                    fullSangam: ""
                });
            } else {
                toast.error(data.message || "Failed to declare result");
            }
        } catch (error) {
            console.error(error);
            toast.error("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between sticky top-0 bg-white dark:bg-gray-800 z-10">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Manual Declare Result</h2>
                    <button
                        onClick={onClose}
                        className="p-2 -mr-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50 rounded-full transition-colors"
                        disabled={loading}
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-5 overflow-y-auto">
                    <form id="declareResultForm" onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Market</label>
                            <select
                                name="marketId"
                                value={formParams.marketId}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                            >
                                <option value="">Select Market</option>
                                {marketsList.map((m) => (
                                    <option key={m._id} value={m._id}>{m.market_name || m.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Date</label>
                            <input
                                type="date"
                                name="date"
                                value={formParams.date}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Single Digit</label>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <span className="text-xs text-gray-500">Andar</span>
                                    <input
                                        type="text"
                                        name="singleDigitAndar"
                                        maxLength={1}
                                        placeholder="e.g. 6"
                                        value={formParams.singleDigitAndar}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all text-center font-bold"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <span className="text-xs text-gray-500">Bahar</span>
                                    <input
                                        type="text"
                                        name="singleDigitBahar"
                                        maxLength={1}
                                        placeholder="e.g. 9"
                                        value={formParams.singleDigitBahar}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all text-center font-bold"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Jodi Digit</label>
                            <input
                                type="text"
                                name="jodiDigit"
                                maxLength={2}
                                placeholder="e.g. 65"
                                value={formParams.jodiDigit}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Single Pana (Open-Close)</label>
                            <input
                                type="text"
                                name="singlePana"
                                placeholder="e.g. 128-560"
                                value={formParams.singlePana}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Double Pana (Open-Close)</label>
                            <input
                                type="text"
                                name="doublePana"
                                placeholder="e.g. 550-334"
                                value={formParams.doublePana}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Triple Pana (Open-Close)</label>
                            <input
                                type="text"
                                name="triplePana"
                                placeholder="e.g. 777-999"
                                value={formParams.triplePana}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Half Sangam</label>
                            <input
                                type="text"
                                name="halfSangam"
                                placeholder="Leave empty — auto from Open/Close Panna (e.g. 128-5 / 1-357)"
                                value={formParams.halfSangam}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Full Sangam</label>
                            <input
                                type="text"
                                name="fullSangam"
                                placeholder="e.g. 128-560"
                                value={formParams.fullSangam}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all"
                            />
                        </div>

                    </form>
                </div>

                <div className="p-5 border-t border-gray-100 dark:border-gray-700 flex gap-3 sticky bottom-0 bg-white dark:bg-gray-800 z-10">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="declareResultForm"
                        disabled={loading}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-medium text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50"
                    >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                        Declare Result
                    </button>
                </div>
            </div>
        </div>
    );
}

