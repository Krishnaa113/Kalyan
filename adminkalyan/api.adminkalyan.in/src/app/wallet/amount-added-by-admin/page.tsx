"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";

interface AdminFundTxn {
  _id: string;
  userId?: { _id: string; name?: string; mobile?: string } | null;
  amount: number;
  title: string;
  description?: string;
  createdAt: string;
}

export default function AmountAddedByAdminPage() {
  const { token } = useAuth();
  const [summary, setSummary] = useState({ today: 0, last7Days: 0, last30Days: 0, total: 0 });
  const [rows, setRows] = useState<AdminFundTxn[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    fetch(`${API_BASE_URL}/admin/wallet/admin-added?limit=200`, {
      headers: { Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          setSummary(json.data.summary);
          setRows(json.data.transactions || []);
        }
      })
      .catch(() => toast.error("Failed to load data"))
      .finally(() => setLoading(false));
  }, [token]);

  const columns: ColumnDef<AdminFundTxn>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    {
      key: "name",
      label: "Name",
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
    {
      key: "amt",
      label: "Amount",
      sortable: true,
      sortValue: (r) => r.amount,
      render: (r) => <span className="text-[#34c38f] font-semibold">+ {r.amount} ₹</span>,
    },
    { key: "note", label: "Transaction Note", sortable: false, render: (r) => r.title || "Amount Added By Admin" },
    { key: "tnote", label: "Transfer Note", sortable: false, render: (r) => r.description || "N/A" },
    {
      key: "date",
      label: "Date",
      sortable: true,
      sortValue: (r) => r.createdAt,
      render: (r) => new Date(r.createdAt).toLocaleString("en-IN"),
    },
    { key: "req", label: "Tx Req. No.", sortable: false, render: (r) => r._id.slice(-6) },
  ];

  const cards = [
    { label: "Today Amount", val: summary.today },
    { label: "Last 7 Days", val: summary.last7Days },
    { label: "Last 30 Days", val: summary.last30Days },
    { label: "Total Amount", val: summary.total },
  ];

  return (
    <div className="space-y-6">
      <h4 className="text-[16px] font-bold text-[#242934] uppercase">AMOUNT ADDED BY ADMIN</h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="ref-card p-5">
            <h4 className="text-[14px] font-medium text-[#74788d]">{c.label}</h4>
            <p className="text-[22px] font-bold text-[#0a70f2] mt-2">₹{c.val.toLocaleString("en-IN")}</p>
          </div>
        ))}
      </div>
      <AdminDataTable title="User wise Amount" data={rows} columns={columns} loading={loading} />
    </div>
  );
}
