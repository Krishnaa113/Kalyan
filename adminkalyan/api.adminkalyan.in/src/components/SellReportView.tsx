"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import {
  SINGLE_DIGITS,
  JODI_DIGITS,
  SINGLE_PANA_BY_ANK,
  DOUBLE_PANA_BY_ANK,
  TRIPLE_PANAS,
} from "@/utils/matkaNumbers";
import toast from "react-hot-toast";

interface Market {
  _id: string;
  market_name: string;
  display_group?: string;
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export default function SellReportView({
  group,
  title = "Customer Sell Report",
}: {
  group: "home" | "starline" | "disawar";
  title?: string;
}) {
  const { token } = useAuth();
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [marketId, setMarketId] = useState("");
  const [gameType, setGameType] = useState("All");
  const [session, setSession] = useState("Open");
  const [markets, setMarkets] = useState<Market[]>([]);
  const [report, setReport] = useState<Record<string, Record<string, number>> | null>(null);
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
    if (!marketId) return toast.error("Please select Game Name");
    setLoading(true);
    try {
      const params = new URLSearchParams({ date, marketId, gameType });
      if (group === "home") params.set("session", session);
      const res = await fetch(`${API_BASE_URL}/admin/reports/sell-report?${params.toString()}`, {
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) {
        setReport(json.data || {});
      }
    } catch {
      toast.error("Failed to fetch sell report");
    } finally {
      setLoading(false);
    }
  };

  const getPoints = (sectionKey: string, num: string): number => {
    if (!report) return 0;
    const matchKey = Object.keys(report).find((k) => k.toLowerCase().includes(sectionKey.toLowerCase()));
    return matchKey ? report[matchKey]?.[num] || 0 : 0;
  };

  const renderNumberGrid = (heading: string, numbers: string[], sectionKey: string) => {
    const sorted = [...numbers].sort((a, b) => getPoints(sectionKey, b) - getPoints(sectionKey, a));
    const chunks = chunkArray(sorted, 10);

    return (
      <div className="space-y-2 mb-6">
        <div className="border border-dashed border-[#c7c7e2] rounded py-1.5 text-center text-[13px] font-semibold text-[#9a16ca] bg-[#fdfaff]">
          {heading}
        </div>
        {chunks.map((rowNums, rIdx) => (
          <div key={rIdx} className="overflow-x-auto border border-[#adb5bd] rounded">
            <table className="w-full border-collapse text-[12px]">
              <tbody>
                <tr className="border-b border-[#adb5bd] bg-white">
                  <td className="px-3 py-1.5 font-semibold text-[#242934] border-r border-[#adb5bd] w-20">
                    Digit
                  </td>
                  {rowNums.map((n) => (
                    <td key={n} className="px-2 py-1.5 font-semibold text-center border-r border-[#adb5bd] last:border-r-0">
                      {n}
                    </td>
                  ))}
                </tr>
                <tr className="bg-white">
                  <td className="px-3 py-1.5 font-semibold text-[#242934] border-r border-[#adb5bd]">
                    Point
                  </td>
                  {rowNums.map((n) => {
                    const pts = getPoints(sectionKey, n);
                    return (
                      <td key={n} className="px-2 py-1.5 text-center border-r border-[#adb5bd] last:border-r-0">
                        <span
                          className={`inline-block min-w-[24px] px-1.5 py-0.5 rounded text-[11px] font-bold text-white ${
                            pts > 0 ? "bg-[#7c3aed]" : "bg-[#f43f5e]"
                          }`}
                        >
                          {pts}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        ))}
      </div>
    );
  };

  const allSinglePanas = Object.values(SINGLE_PANA_BY_ANK).flat();
  const allDoublePanas = Object.values(DOUBLE_PANA_BY_ANK).flat();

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
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
            />
          </div>
          <div className="sm:col-span-3">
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
          <div className="sm:col-span-2">
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Game Type</label>
            <select
              value={gameType}
              onChange={(e) => setGameType(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
            >
              <option value="All">All</option>
              <option value="Single Digit">Single Digit</option>
              <option value="Jodi Digit">Jodi Digit</option>
              <option value="Single Pana">Single Pana</option>
              <option value="Double Pana">Double Pana</option>
              <option value="Triple Pana">Triple Pana</option>
            </select>
          </div>
          {group === "home" && (
            <div className="sm:col-span-2">
              <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Session</label>
              <select
                value={session}
                onChange={(e) => setSession(e.target.value)}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              >
                <option value="Open">Open</option>
                <option value="Close">Close</option>
              </select>
            </div>
          )}
          <div className="sm:col-span-2">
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

      {report && (
        <div className="ref-card p-6">
          {(gameType === "All" || gameType === "Single Digit") &&
            renderNumberGrid("Single Digit", SINGLE_DIGITS, "Single")}
          {group !== "starline" &&
            (gameType === "All" || gameType === "Jodi Digit") &&
            renderNumberGrid("Jodi Digit", JODI_DIGITS, "Jodi")}
          {group !== "disawar" &&
            (gameType === "All" || gameType === "Single Pana") &&
            renderNumberGrid("Single Pana", allSinglePanas, "Single P")}
          {group !== "disawar" &&
            (gameType === "All" || gameType === "Double Pana") &&
            renderNumberGrid("Double Pana", allDoublePanas, "Double")}
          {group !== "disawar" &&
            (gameType === "All" || gameType === "Triple Pana") &&
            renderNumberGrid("Triple Pana", TRIPLE_PANAS, "Triple")}
        </div>
      )}
    </div>
  );
}
