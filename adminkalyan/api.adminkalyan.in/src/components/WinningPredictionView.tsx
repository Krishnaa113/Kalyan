"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import { ALL_VALID_PANAS, JODI_DIGITS } from "@/utils/matkaNumbers";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";

interface Market {
  _id: string;
  market_name: string;
  display_group?: string;
}

interface PredictionBet {
  _id: string;
  userId?: { _id: string; name?: string; mobile?: string } | null;
  amount: number;
  predictedWinAmount: number;
  gameName: string;
}

export default function WinningPredictionView({
  group,
  title = "Winning Prediction",
}: {
  group: "home" | "starline" | "disawar";
  title?: string;
}) {
  const { token } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [marketId, setMarketId] = useState("");
  const [session, setSession] = useState("open");
  const [number, setNumber] = useState(group === "disawar" ? "" : "000");

  const [markets, setMarkets] = useState<Market[]>([]);
  const [totalBidAmount, setTotalBidAmount] = useState(0);
  const [totalWinningAmount, setTotalWinningAmount] = useState(0);
  const [bets, setBets] = useState<PredictionBet[]>([]);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!marketId || !number) return toast.error("Please select Game Name and Number");
    setLoading(true);
    try {
      const params = new URLSearchParams({ date, marketId, session, number });
      const res = await fetch(`${API_BASE_URL}/admin/bets/winning-prediction?${params.toString()}`, {
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) {
        setTotalBidAmount(json.data.totalBidAmount || 0);
        setTotalWinningAmount(json.data.totalWinningAmount || 0);
        setBets(json.data.bets || []);
      } else {
        toast.error(json.message || "Failed to predict winners");
      }
    } catch {
      toast.error("Failed to load prediction");
    } finally {
      setLoading(false);
    }
  };

  const columns: ColumnDef<PredictionBet>[] = [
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
    { key: "amount", label: "Bid Points", sortable: true, sortValue: (r) => r.amount, render: (r) => r.amount },
    {
      key: "win",
      label: "Winning Amount",
      sortable: true,
      sortValue: (r) => r.predictedWinAmount,
      render: (r) => r.predictedWinAmount,
    },
    { key: "type", label: "Type", sortable: true, sortValue: (r) => r.gameName, render: (r) => r.gameName },
    { key: "txid", label: "Bid TX ID", sortable: false, render: (r) => r._id.slice(-7) },
  ];

  const numberOptions = group === "disawar" ? JODI_DIGITS : ALL_VALID_PANAS;

  return (
    <div className="space-y-6">
      <div className="ref-card p-6">
        <h4 className="text-[15px] font-bold text-[#242934] mb-4">{title}</h4>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-3">
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
            />
          </div>

          <div className="sm:col-span-3">
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Game Name</label>
            <select
              value={marketId}
              onChange={(e) => setMarketId(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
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
            <div className="sm:col-span-2">
              <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Session Time</label>
              <select
                value={session}
                onChange={(e) => setSession(e.target.value)}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
              >
                <option value="open">Open Market</option>
                <option value="close">Close Market</option>
              </select>
            </div>
          )}

          <div className="sm:col-span-2">
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">
              {group === "home" ? "Open Pana" : "Number"}
            </label>
            <select
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
            >
              <option value="">-Select Number-</option>
              {numberOptions.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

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

      {/* Summary Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="ref-card p-4 flex items-center justify-between">
          <span className="text-[14px] font-semibold text-[#495057]">Total Bid Amount</span>
          <span className="text-[20px] font-bold text-[#0a70f2]">₹{totalBidAmount}</span>
        </div>
        <div className="ref-card p-4 flex items-center justify-between">
          <span className="text-[14px] font-semibold text-[#495057]">Total Winning Amount</span>
          <span className="text-[20px] font-bold text-[#34c38f]">₹{totalWinningAmount}</span>
        </div>
      </div>

      <AdminDataTable
        title="Winning Prediction List"
        data={bets}
        columns={columns}
        loading={loading}
      />
    </div>
  );
}
