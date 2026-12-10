"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import RightDrawerModal from "@/components/RightDrawerModal";
import toast from "react-hot-toast";

interface Market {
  _id: string;
  market_name: string;
  open_time_ist?: string;
  close_time_ist?: string;
  display_group?: string;
}

interface BetRow {
  _id: string;
  userId?: { _id: string; name?: string; mobile?: string } | null;
  marketId?: { _id: string; name?: string } | null;
  gameName: string;
  session?: string;
  betNumber?: string;
  openDigit?: string;
  closeDigit?: string;
  openSinglePanna?: string;
  closeSinglePanna?: string;
  openDoublePanna?: string;
  closeDoublePanna?: string;
  openTriplePanna?: string;
  closeTriplePanna?: string;
  amount: number;
}

export default function BidHistoryView({
  group,
  title = "Bid History Report",
}: {
  group: "home" | "starline" | "disawar";
  title?: string;
}) {
  const { token } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [marketId, setMarketId] = useState("");
  const [gameType, setGameType] = useState("All Type");
  const [markets, setMarkets] = useState<Market[]>([]);
  const [bets, setBets] = useState<BetRow[]>([]);
  const [loading, setLoading] = useState(false);

  const [editBet, setEditBet] = useState<BetRow | null>(null);
  const [editDigit, setEditDigit] = useState("");
  const [editAmount, setEditAmount] = useState("");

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

  const fetchBets = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!token) return;
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "200" });
      if (date) params.set("date", date);
      if (marketId && marketId !== "ALL") params.set("marketId", marketId);

      const res = await fetch(`${API_BASE_URL}/bets/history?${params.toString()}`, { headers: authHeaders });
      const json = await res.json();
      if (json.success) {
        const groupIds = new Set(markets.map((m) => m._id));
        let rows: BetRow[] = json.data || [];
        if (groupIds.size > 0 && !marketId) {
          rows = rows.filter((b) => b.marketId && groupIds.has(b.marketId._id));
        }
        if (gameType && gameType !== "All Type") {
          rows = rows.filter((b) => (b.gameName || "").toLowerCase().includes(gameType.toLowerCase()));
        }
        setBets(rows);
      }
    } catch {
      toast.error("Failed to fetch bid history");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editBet) return;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/bets/${editBet._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({
          betNumber: editDigit,
          amount: Number(editAmount || editBet.amount),
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Bid updated successfully");
        setEditBet(null);
        fetchBets();
      } else {
        toast.error(json.message || "Update failed");
      }
    } catch {
      toast.error("Update failed");
    }
  };

  const columns: ColumnDef<BetRow>[] = [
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
    { key: "game", label: "Game Name", sortable: true, sortValue: (r) => r.marketId?.name || "", render: (r) => r.marketId?.name || "-" },
    { key: "type", label: "Game Type", sortable: true, sortValue: (r) => r.gameName, render: (r) => r.gameName },
    ...(group === "home"
      ? [
          {
            key: "session",
            label: "Session",
            sortable: true,
            sortValue: (r: BetRow) => r.session || "",
            render: (r: BetRow) => (r.session ? r.session.toUpperCase() : "-"),
          },
          {
            key: "openPana",
            label: "Open Paana",
            sortable: false,
            render: (r: BetRow) => r.openSinglePanna || r.openDoublePanna || r.openTriplePanna || "N/A",
          },
          {
            key: "openDigit",
            label: "Open Digit",
            sortable: false,
            render: (r: BetRow) => r.openDigit || (r.session === "open" ? r.betNumber : "N/A") || "N/A",
          },
          {
            key: "closePana",
            label: "Close Paana",
            sortable: false,
            render: (r: BetRow) => r.closeSinglePanna || r.closeDoublePanna || r.closeTriplePanna || "N/A",
          },
          {
            key: "closeDigit",
            label: "Close Digit",
            sortable: false,
            render: (r: BetRow) => r.closeDigit || (r.session === "close" ? r.betNumber : "N/A") || "N/A",
          },
        ]
      : [
          {
            key: "digit",
            label: "Digit / Number",
            sortable: false,
            render: (r: BetRow) => r.betNumber || "-",
          },
        ]),
    { key: "points", label: "Points", sortable: true, sortValue: (r) => r.amount, render: (r) => r.amount },
    {
      key: "action",
      label: "Action",
      sortable: false,
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            setEditBet(r);
            setEditDigit(r.betNumber || "");
            setEditAmount(String(r.amount));
          }}
          className="btn-xs bg-[#0a70f2] text-white hover:bg-[#085ed0]"
        >
          Edit
        </button>
      ),
    },
  ];

  const gameTypes =
    group === "home"
      ? ["All Type", "Single Digit", "Jodi Digit", "Single Pana", "Double Pana", "Triple Pana", "Half Sangam", "Full Sangam"]
      : group === "starline"
      ? ["All Type", "Single Digit", "Single Pana", "Double Pana", "Triple Pana"]
      : ["All Type", "Left Digit", "Right Digit", "Jodi Digit"];

  return (
    <div className="space-y-6">
      <div className="ref-card p-6">
        <h4 className="text-[15px] font-bold text-[#242934] mb-4">{title}</h4>
        <form onSubmit={fetchBets} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-3">
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
            />
          </div>
          <div className="sm:col-span-4">
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Game Name</label>
            <select
              value={marketId}
              onChange={(e) => setMarketId(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
            >
              <option value="">-Select Game Name-</option>
              <option value="ALL">All Games</option>
              {markets.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.market_name} {m.open_time_ist ? `(${m.open_time_ist}-${m.close_time_ist || ""})` : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Game Type</label>
            <select
              value={gameType}
              onChange={(e) => setGameType(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
            >
              {gameTypes.map((gt) => (
                <option key={gt} value={gt}>
                  {gt}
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

      <AdminDataTable title="Bid History List" data={bets} columns={columns} loading={loading} />

      <RightDrawerModal open={!!editBet} title="Update Bid" onClose={() => setEditBet(null)}>
        <form onSubmit={handleUpdateBet} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#495057] mb-1">Digit / Number</label>
            <input
              type="text"
              value={editDigit}
              onChange={(e) => setEditDigit(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#495057] mb-1">Points</label>
            <input
              type="number"
              value={editAmount}
              onChange={(e) => setEditAmount(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
            />
          </div>
          <button
            type="submit"
            className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-5 py-2 rounded"
          >
            Update
          </button>
        </form>
      </RightDrawerModal>
    </div>
  );
}
