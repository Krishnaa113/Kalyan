"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";

interface Market {
  _id: string;
  market_name: string;
}

interface BetRow {
  _id: string;
  userId?: { name?: string; mobile?: string } | null;
  amount: number;
  gameName: string;
  status: string;
}

export default function BidRevertPage() {
  const { token } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [marketId, setMarketId] = useState("");
  const [markets, setMarkets] = useState<Market[]>([]);
  const [bets, setBets] = useState<BetRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [reverting, setReverting] = useState(false);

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

  const fetchBets = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!marketId) return toast.error("Please select Game Name");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/bets/history?date=${date}&marketId=${marketId}&limit=200`, {
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) setBets(json.data || []);
    } catch {
      toast.error("Failed to load bids");
    } finally {
      setLoading(false);
    }
  };

  const handleRevertAll = async () => {
    if (!marketId) return toast.error("Please select Game Name first");
    if (!confirm("Revert and refund all active bids for this date and game?")) return;
    setReverting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/bets/revert`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ date, marketId }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message);
        fetchBets();
      } else {
        toast.error(json.message || "Revert failed");
      }
    } catch {
      toast.error("Error reverting bids");
    } finally {
      setReverting(false);
    }
  };

  const columns: ColumnDef<BetRow>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    { key: "user", label: "User Name", sortable: true, sortValue: (r) => r.userId?.name || "", render: (r) => r.userId?.name || r.userId?.mobile || "-" },
    { key: "pts", label: "Bid Points", sortable: true, sortValue: (r) => r.amount, render: (r) => r.amount },
    { key: "type", label: "Type", sortable: true, sortValue: (r) => r.gameName, render: (r) => `${r.gameName} (${r.status})` },
  ];

  return (
    <div className="space-y-6">
      <div className="ref-card p-6">
        <h4 className="text-[15px] font-bold text-[#242934] mb-4">Bid Revert</h4>
        <form onSubmit={fetchBets} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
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
              className="w-full bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium py-2 rounded cursor-pointer"
            >
              Submit
            </button>
          </div>
        </form>
      </div>

      <AdminDataTable
        title="Bid Revert List"
        headerRight={
          bets.length > 0 && (
            <button
              type="button"
              disabled={reverting}
              onClick={handleRevertAll}
              className="bg-[#f46a6a] hover:bg-[#e15555] text-white text-[12px] font-medium px-4 py-1.5 rounded"
            >
              {reverting ? "Reverting..." : "Revert & Refund All"}
            </button>
          )
        }
        data={bets}
        columns={columns}
        loading={loading}
      />
    </div>
  );
}
