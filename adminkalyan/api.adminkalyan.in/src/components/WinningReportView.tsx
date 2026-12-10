"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";

interface Market {
  _id: string;
  market_name: string;
  display_group?: string;
}

interface WinnerRow {
  _id: string;
  userId?: { _id: string; name?: string; email?: string } | null;
  marketId?: { _id: string; name?: string } | null;
  gameName: string;
  session?: string;
  betNumber?: string;
  amount: number;
  winAmount: number;
  createdAt: string;
}

export default function WinningReportView({
  group,
  title = "Winning History Report",
}: {
  group: "home" | "starline" | "disawar";
  title?: string;
}) {
  const { token } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [marketId, setMarketId] = useState("");
  const [marketTime, setMarketTime] = useState("");
  const [markets, setMarkets] = useState<Market[]>([]);
  const [winners, setWinners] = useState<WinnerRow[]>([]);
  const [loading, setLoading] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE_URL}/admin/markets/all`, { headers: authHeaders })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          setMarkets((json.data || []).filter((m: Market) => (m.display_group || "home") === group));
        }
      })
      .catch(() => {});
  }, [token, group]);

  const fetchWinners = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ date, limit: "200" });
      if (marketId) params.set("marketId", marketId);
      const res = await fetch(`${API_BASE_URL}/admin/bets/winners?${params.toString()}`, {
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) {
        const groupIds = new Set(markets.map((m) => m._id));
        let rows: WinnerRow[] = json.data || [];
        if (groupIds.size > 0 && !marketId) {
          rows = rows.filter((w) => w.marketId && groupIds.has(w.marketId._id));
        }
        if (marketTime) {
          rows = rows.filter((w) => (w.session || "").toLowerCase() === marketTime.toLowerCase());
        }
        setWinners(rows);
      }
    } catch {
      toast.error("Failed to fetch winners");
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDef<WinnerRow>[] = [
    {
      key: "user",
      label: "User Name",
      sortable: true,
      sortValue: (r) => r.userId?.name || "",
      render: (r) =>
        r.userId ? (
          <Link href={`/users/${r.userId._id}`} className="text-[#0a70f2] hover:underline">
            {r.userId.name || r.userId.email}
          </Link>
        ) : (
          "-"
        ),
    },
    { key: "game", label: "Game Name", sortable: true, sortValue: (r) => r.marketId?.name || "", render: (r) => r.marketId?.name || "-" },
    { key: "type", label: "Game Type", sortable: true, sortValue: (r) => r.gameName, render: (r) => r.gameName },
    { key: "num", label: "Digit / Pana", sortable: false, render: (r) => r.betNumber || "-" },
    { key: "pts", label: "Points", sortable: true, sortValue: (r) => r.amount, render: (r) => r.amount },
    { key: "amt", label: "Amount", sortable: true, sortValue: (r) => r.winAmount, render: (r) => `₹${r.winAmount}` },
    { key: "txid", label: "Tx Id", sortable: false, render: (r) => r._id.slice(-7) },
    {
      key: "txdate",
      label: "Tx Date",
      sortable: true,
      sortValue: (r) => r.createdAt,
      render: (r) => new Date(r.createdAt).toLocaleString("en-IN"),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="ref-card p-6">
        <h4 className="text-[15px] font-bold text-[#242934] mb-4">{title}</h4>
        <form onSubmit={fetchWinners} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-3">
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Game Name</label>
            <select
              value={marketId}
              onChange={(e) => setMarketId(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
            >
              <option value="">-Select Game Name-</option>
              {markets.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.market_name}
                </option>
              ))}
            </select>
          </div>
          {group === "home" && (
            <div className="sm:col-span-3">
              <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Market Time</label>
              <select
                value={marketTime}
                onChange={(e) => setMarketTime(e.target.value)}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              >
                <option value="">-Select Market Time-</option>
                <option value="open">Open Market</option>
                <option value="close">Close Market</option>
              </select>
            </div>
          )}
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium py-2 rounded cursor-pointer"
            >
              Submit
            </button>
          </div>
        </form>
      </div>

      <AdminDataTable title="Winning History List" data={winners} columns={columns} loading={loading} />
    </div>
  );
}
