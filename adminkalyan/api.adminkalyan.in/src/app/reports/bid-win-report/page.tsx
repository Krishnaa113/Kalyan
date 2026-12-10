"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";
import { X } from "lucide-react";

interface Market {
  _id: string;
  market_name: string;
}

interface BetItem {
  _id: string;
  userId?: { _id: string; name?: string; mobile?: string } | null;
  gameName: string;
  session?: string;
  betNumber?: string;
  amount: number;
  winAmount: number;
}

export default function BidWinReportPage() {
  const { token } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [marketId, setMarketId] = useState("");
  const [markets, setMarkets] = useState<Market[]>([]);
  const [summary, setSummary] = useState<{
    totalBidAmount: number;
    totalWinAmount: number;
    totalProfitAmount: number;
    bets: BetItem[];
    winningBets: BetItem[];
  } | null>(null);
  const [modalKind, setModalKind] = useState<"bids" | "wins" | null>(null);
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
        if (json.success) setMarkets(json.data || []);
      })
      .catch(() => {});
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ date });
      if (marketId) params.set("marketId", marketId);
      const res = await fetch(`${API_BASE_URL}/admin/reports/bid-win-summary?${params.toString()}`, {
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) setSummary(json.data);
    } catch {
      toast.error("Failed to fetch Bid Win Report");
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDef<BetItem>[] = [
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
    { key: "txid", label: "Bid TX ID", sortable: false, render: (r) => r._id.slice(-7) },
    { key: "type", label: "Game Type", sortable: true, sortValue: (r) => r.gameName, render: (r) => r.gameName },
    { key: "session", label: "Session", sortable: false, render: (r) => (r.session || "-").toUpperCase() },
    { key: "num", label: "Number", sortable: false, render: (r) => r.betNumber || "-" },
    { key: "amt", label: "Points", sortable: true, sortValue: (r) => r.amount, render: (r) => r.amount },
    { key: "win", label: "Win Amount", sortable: true, sortValue: (r) => r.winAmount, render: (r) => r.winAmount || 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="ref-card p-6">
        <h5 className="text-[15px] font-bold text-[#242934] mb-4">Winning History Report</h5>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-4">
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
            />
          </div>
          <div className="sm:col-span-5">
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
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium py-2 rounded cursor-pointer"
            >
              {loading ? "Loading..." : "Submit"}
            </button>
          </div>
        </form>
      </div>

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="ref-card p-5 flex items-center justify-between">
            <div>
              <h5 className="text-[14px] font-semibold text-[#495057]">Total Bid Amount</h5>
              <h5 className="text-[22px] font-bold text-[#0a70f2] mt-1">₹ {summary.totalBidAmount}</h5>
            </div>
            <button
              type="button"
              onClick={() => setModalKind("bids")}
              className="bg-[#0a70f2] text-white text-[12px] px-4 py-1.5 rounded hover:bg-[#085ed0]"
            >
              View
            </button>
          </div>

          <div className="ref-card p-5 flex items-center justify-between">
            <div>
              <h5 className="text-[14px] font-semibold text-[#495057]">Total Win Amount</h5>
              <h5 className="text-[22px] font-bold text-[#34c38f] mt-1">₹ {summary.totalWinAmount}</h5>
            </div>
            <button
              type="button"
              onClick={() => setModalKind("wins")}
              className="bg-[#0a70f2] text-white text-[12px] px-4 py-1.5 rounded hover:bg-[#085ed0]"
            >
              View
            </button>
          </div>

          <div className="ref-card p-5">
            <h5 className="text-[14px] font-semibold text-[#495057]">Total Profit Amount</h5>
            <h5 className="text-[22px] font-bold text-[#242934] mt-1">₹ {summary.totalProfitAmount}</h5>
          </div>
        </div>
      )}

      {modalKind && summary && (
        <div className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded shadow-xl max-w-5xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 bg-[#2a3042] text-white">
              <h5 className="font-semibold text-[15px]">
                {modalKind === "bids" ? "Bid History" : "Winning History"}
              </h5>
              <button type="button" onClick={() => setModalKind(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="p-4 overflow-y-auto">
              <AdminDataTable
                data={modalKind === "bids" ? summary.bets : summary.winningBets}
                columns={columns}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
