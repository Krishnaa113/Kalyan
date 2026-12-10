"use client";

import { useState, useCallback, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import {
    Search, Loader2, RefreshCw, CheckCircle, XCircle,
    ChevronLeft, ChevronRight, ArrowDownLeft
} from "lucide-react";
import toast from "react-hot-toast";

import RemarkModal from "./RemarkModal";

interface WithdrawalRequest {
    _id: string;
    userId: {
        _id: string;
        name: string;
        mobile: string;
        email: string;
    };
    amount: number;
    status: "PENDING" | "APPROVED" | "REJECTED";
    bankAccountId: {
        _id: string;
        type: "UPI" | "MOBILE";
        accountHolderName?: string;
        bankName?: string;
        ifscCode?: string;
        accountNumber?: string;
        upiId?: string;
        mobileNumber?: string;
    };
    createdAt: string;
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export default function WithdrawalRequestsPage() {
    const { token } = useAuth();
    const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState<Pagination>({
        page: 1, limit: 10, total: 0, totalPages: 0,
    });

    // Modal controls
    const [isRemarkModalOpen, setIsRemarkModalOpen] = useState(false);
    const [selectedRequestId, setSelectedRequestId] = useState<string | null>(null);
    const [actionType, setActionType] = useState<"APPROVE" | "REJECT">("APPROVE");

    const fetchRequests = useCallback(async (pageNo = 1) => {
        setLoading(true);
        try {
            const res = await fetch(`${API_BASE_URL}/admin/withdrawal-requests?page=${pageNo}`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
            });

            const data = await res.json();

            if (data.success) {
                setRequests(data.data || []);
                setPagination(data.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 });
            } else {
                toast.error(data.message || "Failed to fetch withdrawal requests");
            }
        } catch (error) {
            console.error("Error fetching requests:", error);
            toast.error("Error loading withdrawal requests");
        } finally {
            setLoading(false);
        }
    }, [token]);

    useEffect(() => {
        if (token) {
            fetchRequests();
        }
    }, [token, fetchRequests]);

    const handleRemarkSubmit = async (remark: string) => {
        if (!selectedRequestId) return;

        try {
            const endpoint = actionType === "APPROVE"
                ? `/admin/withdrawal-request/approve/${selectedRequestId}`
                : `/admin/withdrawal-request/reject/${selectedRequestId}`;

            const res = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: token && token.startsWith("Bearer") ? token : `Bearer ${token}`,
                },
                body: JSON.stringify({ adminRemark: remark }),
            });

            const data = await res.json();

            if (data.success) {
                toast.success(`Request ${actionType.toLowerCase()}ed successfully`);
                fetchRequests(pagination.page);
                setIsRemarkModalOpen(false);
                setSelectedRequestId(null);
            } else {
                toast.error(data.message || "Failed to update status");
            }
        } catch (error) {
            console.error("Error updating status:", error);
            toast.error("Something went wrong");
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-IN", {
            day: "2-digit", month: "short", year: "numeric",
            hour: "2-digit", minute: "2-digit"
        });
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between gap-4 items-center bg-white dark:bg-gray-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                        <ArrowDownLeft className="text-indigo-600 dark:text-indigo-400 w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Withdrawal Requests</h1>
                </div>
                <button
                    onClick={() => fetchRequests(pagination.page)}
                    className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-gray-700 rounded-lg transition-all"
                    title="Refresh List"
                >
                    <RefreshCw className={`w-5 h-5 ${loading ? "animate-spin" : ""}`} />
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700 text-left">
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">User Details</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Amount</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Bank Details</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center">
                                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600" />
                                        <p className="mt-2 text-sm text-gray-500">Loading requests...</p>
                                    </td>
                                </tr>
                            ) : requests.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                                        No withdrawal requests found
                                    </td>
                                </tr>
                            ) : (
                                requests.map((req) => (
                                    <tr key={req._id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="font-medium text-gray-900 dark:text-white">{req.userId.name}</span>
                                                <span className="text-sm text-gray-500">{req.userId.mobile}</span>
                                                <span className="text-xs text-gray-400">{req.userId.email}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-lg font-bold text-gray-900 dark:text-white">₹{req.amount}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col text-sm">
                                                <span className="font-semibold text-gray-700 dark:text-gray-300">
                                                    {req.bankAccountId?.type === 'UPI' ? 'UPI ID' : (req.bankAccountId?.type === 'MOBILE' ? 'Mobile Number' : 'N/A')}
                                                </span>
                                                <span className="text-gray-600 dark:text-gray-400">
                                                    {req.bankAccountId?.type === 'UPI'
                                                        ? (req.bankAccountId?.upiId || '-')
                                                        : (req.bankAccountId?.mobileNumber || '-')}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            {formatDate(req.createdAt)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${req.status === 'APPROVED'
                                                ? "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800"
                                                : req.status === 'REJECTED'
                                                    ? "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800"
                                                    : "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800"
                                                }`}>
                                                {req.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            {req.status === 'PENDING' ? (
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => {
                                                            setSelectedRequestId(req._id);
                                                            setActionType("APPROVE");
                                                            setIsRemarkModalOpen(true);
                                                        }}
                                                        className="p-1.5 rounded-lg text-green-600 hover:text-green-700 transition-colors"
                                                        title="Approve"
                                                    >
                                                        <CheckCircle className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setSelectedRequestId(req._id);
                                                            setActionType("REJECT");
                                                            setIsRemarkModalOpen(true);
                                                        }}
                                                        className="p-1.5 rounded-lg text-red-600 hover:text-red-700 transition-colors"
                                                        title="Reject"
                                                    >
                                                        <XCircle className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="text-sm text-gray-400">-</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="px-6 py-4 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                        Page {pagination.page} of {pagination.totalPages || 1}
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => fetchRequests(pagination.page - 1)}
                            disabled={pagination.page <= 1}
                            className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => fetchRequests(pagination.page + 1)}
                            disabled={pagination.page >= (pagination.totalPages || 1)}
                            className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            <RemarkModal
                isOpen={isRemarkModalOpen}
                onClose={() => {
                    setIsRemarkModalOpen(false);
                    setSelectedRequestId(null);
                }}
                onSubmit={handleRemarkSubmit}
                action={actionType}
            />
        </div >
    );
}
