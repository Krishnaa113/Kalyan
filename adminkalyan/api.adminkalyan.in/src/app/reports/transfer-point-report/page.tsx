"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";

interface TransferTxn {
  _id: string;
  userId?: { _id: string; name?: string; mobile?: string } | null;
  amount: number;
  title: string;
  createdAt: string;
}

export default function TransferPointReportPage() {
  const { token } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [rows, setRows] = useState<TransferTxn[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/reports/transfer-points?date=${date}`, {
        headers: { Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setTotalAmount(json.data.totalAmount || 0);
        setRows(json.data.transactions || []);
      }
    } catch {
      toast.error("Failed to fetch transfer point report");
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDef<TransferTxn>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    { key: "sender", label: "Sender Name", sortable: false, render: () => "Admin / System" },
    {
      key: "receiver",
      label: "Receiver Name",
      sortable: true,
      sortValue: (r) => r.userId?.name || "",
      render: (r) => r.userId?.name || r.userId?.mobile || "-",
    },
    { key: "amt", label: "Amount", sortable: true, sortValue: (r) => r.amount, render: (r) => `₹${r.amount}` },
    {
      key: "date",
      label: "Date",
      sortable: true,
      sortValue: (r) => r.createdAt,
      render: (r) => new Date(r.createdAt).toLocaleString("en-IN"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="ref-card p-6">
        <h5 className="text-[15px] font-bold text-[#242934] mb-4">Transfer Point Report</h5>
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

      <AdminDataTable
        title={`Transfer List Total Transfer Amount:${totalAmount}`}
        data={rows}
        columns={columns}
        loading={loading}
      />
    </div>
  );
}
