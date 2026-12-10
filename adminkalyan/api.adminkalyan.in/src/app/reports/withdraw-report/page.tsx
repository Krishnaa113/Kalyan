"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";
import { Eye } from "lucide-react";

interface WithdrawReq {
  _id: string;
  userId?: { _id: string; name?: string; mobile?: string } | null;
  amount: number;
  status: string;
  createdAt: string;
  bankAccountId?: {
    type?: string;
    upiId?: string;
    mobileNumber?: string;
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
  } | null;
}

export default function WithdrawReportPage() {
  const { token } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [rows, setRows] = useState<WithdrawReq[]>([]);
  const [loading, setLoading] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  const fetchWithdrawals = async (filterByDate = false) => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/withdrawal-requests?limit=200`, { headers: authHeaders });
      const json = await res.json();
      if (json.success) {
        let list: WithdrawReq[] = json.data || [];
        if (filterByDate && date) {
          list = list.filter((w) => new Date(w.createdAt).toISOString().split("T")[0] === date);
        }
        setRows(list);
      }
    } catch {
      toast.error("Failed to fetch withdraw report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdrawals(false);
  }, [token]);

  const columns: ColumnDef<WithdrawReq>[] = [
    {
      key: "user",
      label: "User Name",
      sortable: true,
      sortValue: (r) => r.userId?.name || "",
      render: (r) =>
        r.userId ? (
          <Link href={`/users/${r.userId._id}`} className="text-[#0a70f2] hover:underline">
            {r.userId.name || "-"}
          </Link>
        ) : (
          "-"
        ),
    },
    { key: "mobile", label: "Mobile", sortable: false, render: (r) => r.userId?.mobile || "-" },
    { key: "amount", label: "Amount", sortable: true, sortValue: (r) => r.amount, render: (r) => `₹${r.amount}` },
    {
      key: "method",
      label: "Payment Method",
      sortable: false,
      render: (r) => r.bankAccountId?.type || "Bank/UPI",
    },
    { key: "reqNo", label: "Request No.", sortable: false, render: (r) => r._id.slice(-7) },
    {
      key: "date",
      label: "Date",
      sortable: true,
      sortValue: (r) => r.createdAt,
      render: (r) => new Date(r.createdAt).toLocaleString("en-IN"),
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => (
        <span
          className={`px-2 py-0.5 rounded text-[11px] font-semibold text-white ${
            r.status === "APPROVED" ? "bg-[#34c38f]" : r.status === "REJECTED" ? "bg-[#f46a6a]" : "bg-[#f1b44c]"
          }`}
        >
          {r.status === "APPROVED" ? "Accepted" : r.status}
        </span>
      ),
    },
    {
      key: "view",
      label: "View",
      sortable: false,
      render: (r) =>
        r.userId ? (
          <Link href={`/users/${r.userId._id}`} className="text-[#0a70f2]">
            <Eye size={16} />
          </Link>
        ) : (
          "-"
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="ref-card p-6">
        <h5 className="text-[15px] font-bold text-[#242934] mb-4">Withdraw History Report</h5>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchWithdrawals(true);
          }}
          className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end max-w-xl"
        >
          <div className="sm:col-span-7">
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
            />
          </div>
          <div className="sm:col-span-5">
            <button
              type="submit"
              className="w-full bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium py-2 rounded cursor-pointer"
            >
              Submit
            </button>
          </div>
        </form>
      </div>

      <AdminDataTable title="Withdraw List" data={rows} columns={columns} loading={loading} />
    </div>
  );
}
