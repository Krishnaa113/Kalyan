"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";

interface AutoDeposit {
  _id: string;
  userId?: { _id: string; name?: string; mobile?: string } | null;
  amount: number;
  paymentMethod?: string;
  utrNumber?: string;
  createdAt: string;
}

export default function AutoDepositHistoryPage() {
  const { token } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [rows, setRows] = useState<AutoDeposit[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/deposit-requests?mode=auto&date=${date}&limit=200`, {
        headers: { Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setRows(json.data || []);
        setTotalAmount(json.totalApprovedAmount || 0);
      }
    } catch {
      toast.error("Failed to fetch auto deposit history");
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDef<AutoDeposit>[] = [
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
    { key: "method", label: "Method", sortable: false, render: (r) => r.paymentMethod || "-" },
    { key: "upi", label: "UPI", sortable: false, render: (r) => r.paymentMethod || "-" },
    { key: "req", label: "Txn Request No.", sortable: false, render: (r) => r.utrNumber || "-" },
    { key: "txid", label: "Txn ID", sortable: false, render: (r) => r._id.slice(-8) },
    {
      key: "date",
      label: "Txn Date",
      sortable: true,
      sortValue: (r) => r.createdAt,
      render: (r) => new Date(r.createdAt).toLocaleString("en-IN"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="ref-card p-6">
        <h4 className="text-[15px] font-bold text-[#242934] mb-4">Auto Deposit</h4>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end max-w-xl">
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

      <div className="ref-card px-6 py-4">
        <h4 className="text-[15px] font-bold text-[#242934]">Total Amount: ₹ {totalAmount}</h4>
      </div>

      <AdminDataTable title="Auto Deposit History" data={rows} columns={columns} loading={loading} />
    </div>
  );
}
