"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";

interface AutoTxn {
  _id: string;
  userId?: { _id: string; name?: string; mobile?: string } | null;
  amount: number;
  utrNumber?: string;
  paymentMethod?: string;
  adminRemark?: string;
  status: string;
  createdAt: string;
}

export default function AutopayTransactionPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState<AutoTxn[]>([]);
  const [loading, setLoading] = useState(true);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  const fetchList = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/deposit-requests?mode=auto&limit=200`, {
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) setRows(json.data || []);
    } catch {
      toast.error("Failed to load autopay transactions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, [token]);

  const handleAction = async (id: string, action: "approve" | "reject") => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/deposit-request/${action}/${id}`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ adminRemark: action === "approve" ? "Accepted" : "Rejected" }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message);
        fetchList();
      } else {
        toast.error(json.message || "Action failed");
      }
    } catch {
      toast.error("Action failed");
    }
  };

  const columns: ColumnDef<AutoTxn>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    {
      key: "user",
      label: "User Name",
      sortable: true,
      sortValue: (r) => r.userId?.name || "",
      render: (r) =>
        r.userId ? (
          <Link href={`/users/${r.userId._id}`} className="text-[#0a70f2] hover:underline">
            {r.userId.name || r.userId.mobile}
          </Link>
        ) : (
          "-"
        ),
    },
    { key: "amt", label: "Amount", sortable: true, sortValue: (r) => r.amount, render: (r) => `₹${r.amount}` },
    { key: "req", label: "Request No.", sortable: false, render: (r) => r.utrNumber || "-" },
    { key: "txid", label: "Txn Id", sortable: false, render: (r) => r.paymentMethod || "-" },
    { key: "remark", label: "Remark", sortable: false, render: (r) => r.adminRemark || "" },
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
          {r.status === "APPROVED" ? "Accepted" : r.status === "REJECTED" ? "Rejected" : "Pending"}
        </span>
      ),
    },
    {
      key: "action",
      label: "Action",
      sortable: false,
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={r.status !== "PENDING"}
            onClick={() => handleAction(r._id, "approve")}
            className="btn-xs border border-[#9a86ea] text-[#6d5ce6] disabled:opacity-40"
          >
            Accept
          </button>
          <button
            type="button"
            disabled={r.status !== "PENDING"}
            onClick={() => handleAction(r._id, "reject")}
            className="btn-xs border border-[#f59898] text-[#f46a6a] disabled:opacity-40"
          >
            Reject
          </button>
        </div>
      ),
    },
  ];

  return <AdminDataTable title="Fund Request Auto Deposit History" data={rows} columns={columns} loading={loading} />;
}
