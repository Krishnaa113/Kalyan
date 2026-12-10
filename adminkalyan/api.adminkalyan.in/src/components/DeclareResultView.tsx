"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import { ALL_VALID_PANAS, getDigitFromPana } from "@/utils/matkaNumbers";
import toast from "react-hot-toast";

interface Market {
  _id: string;
  market_name: string;
  open_time_ist?: string;
  close_time_ist?: string;
  display_group?: string;
}

interface ResultItem {
  _id: string;
  marketId: { _id: string; name: string } | null;
  date: string;
  openResult?: { single?: string; digit?: string } | null;
  closeResult?: { single?: string; digit?: string } | null;
  jodiDigit?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface DeclareResultViewProps {
  group: "home" | "starline" | "disawar";
  title?: string;
}

export default function DeclareResultView({ group, title = "Declare Result" }: DeclareResultViewProps) {
  const { token } = useAuth();
  const today = new Date().toISOString().split("T")[0];

  const [resultDate, setResultDate] = useState(today);
  const [selectedMarketId, setSelectedMarketId] = useState("");
  const [session, setSession] = useState(group === "home" ? "" : "open");
  const [showDeclareBox, setShowDeclareBox] = useState(false);

  const [panna, setPanna] = useState("");
  const [digit, setDigit] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [historyDate, setHistoryDate] = useState(today);
  const [markets, setMarkets] = useState<Market[]>([]);
  const [results, setResults] = useState<ResultItem[]>([]);
  const [loadingResults, setLoadingResults] = useState(true);

  const [editTarget, setEditTarget] = useState<{ result: ResultItem; session: "open" | "close" } | null>(null);
  const [editPanna, setEditPanna] = useState("");
  const [editDigit, setEditDigit] = useState("");

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  const fetchMarkets = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/markets/all`, { headers: authHeaders });
      const json = await res.json();
      if (json.success) {
        const list = (json.data || []).filter((m: Market) => (m.display_group || "home") === group);
        setMarkets(list);
      }
    } catch {
      toast.error("Failed to fetch markets");
    }
  };

  const fetchResults = async () => {
    if (!token) return;
    setLoadingResults(true);
    try {
      const res = await fetch(`${API_BASE_URL}/results?date=${historyDate}`, { headers: authHeaders });
      const json = await res.json();
      if (json.success) {
        const allowedIds = new Set(markets.map((m) => m._id));
        const rows = (json.data || []).filter((r: ResultItem) =>
          allowedIds.size > 0 ? r.marketId && allowedIds.has(r.marketId._id) : true
        );
        setResults(rows);
      }
    } catch {
      toast.error("Failed to fetch results");
    } finally {
      setLoadingResults(false);
    }
  };

  useEffect(() => {
    fetchMarkets();
  }, [token, group]);

  useEffect(() => {
    fetchResults();
  }, [token, historyDate, markets.length]);

  const handleGo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMarketId) return toast.error("Please select Game Name");
    if (group === "home" && !session) return toast.error("Please select Session");
    setShowDeclareBox(true);
  };

  const handlePannaChange = (val: string) => {
    setPanna(val);
    if (group === "disawar") {
      setDigit(val);
    } else if (val.length === 3) {
      setDigit(getDigitFromPana(val));
    } else {
      setDigit("");
    }
  };

  const handleDeclare = async () => {
    if (!panna) return toast.error("Please select or enter Panna / Number");
    setSubmitting(true);
    try {
      const activeSession = group === "home" ? session.toLowerCase() : "open";
      const payload: Record<string, string> = {
        marketId: selectedMarketId,
        date: resultDate,
      };
      if (group === "disawar") {
        payload.jodiDigit = panna.padStart(2, "0").slice(-2);
        payload.singleDigit = payload.jodiDigit.slice(-1);
      } else if (activeSession === "open") {
        payload.openSinglePana = panna;
        payload.openDigit = digit || getDigitFromPana(panna);
      } else {
        payload.closeSinglePana = panna;
        payload.closeDigit = digit || getDigitFromPana(panna);
      }

      const res = await fetch(`${API_BASE_URL}/admin/results/manual-declare`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message || "Result declared successfully");
        setPanna("");
        setDigit("");
        setShowDeclareBox(false);
        fetchResults();
      } else {
        toast.error(json.message || "Failed to declare result");
      }
    } catch {
      toast.error("Error declaring result");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSession = async (resultId: string, sess: "open" | "close") => {
    if (!confirm(`Delete ${sess.toUpperCase()} result?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/results/${resultId}?session=${sess}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Result deleted");
        fetchResults();
      } else {
        toast.error(json.message || "Delete failed");
      }
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleEditSave = async () => {
    if (!editTarget || !editPanna) return;
    try {
      const payload: Record<string, string> = {
        marketId: editTarget.result.marketId?._id || "",
        date: editTarget.result.date,
      };
      if (editTarget.session === "open") {
        payload.openSinglePana = editPanna;
        payload.openDigit = editDigit || getDigitFromPana(editPanna);
      } else {
        payload.closeSinglePana = editPanna;
        payload.closeDigit = editDigit || getDigitFromPana(editPanna);
      }
      const res = await fetch(`${API_BASE_URL}/admin/results/manual-declare`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Result updated");
        setEditTarget(null);
        fetchResults();
      } else {
        toast.error(json.message || "Update failed");
      }
    } catch {
      toast.error("Update failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h4 className="text-[16px] font-bold text-[#242934] uppercase">{title}</h4>
      </div>

      {/* Select Game Card */}
      <div className="ref-card p-6">
        <h4 className="text-[15px] font-bold text-[#242934] mb-4">Select Game</h4>
        <form onSubmit={handleGo} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-3">
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Result Date</label>
            <input
              type="date"
              value={resultDate}
              onChange={(e) => setResultDate(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
            />
          </div>

          <div className={group === "home" ? "sm:col-span-4" : "sm:col-span-6"}>
            <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Game Name</label>
            <select
              value={selectedMarketId}
              onChange={(e) => setSelectedMarketId(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
            >
              <option value="">Select Name</option>
              {markets.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.market_name} {m.open_time_ist ? `(${m.open_time_ist}-${m.close_time_ist || ""})` : ""}
                </option>
              ))}
            </select>
          </div>

          {group === "home" && (
            <div className="sm:col-span-3">
              <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Session</label>
              <select
                value={session}
                onChange={(e) => setSession(e.target.value)}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
              >
                <option value="">-Select Session-</option>
                <option value="Open">Open</option>
                <option value="Close">Close</option>
              </select>
            </div>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium py-2 rounded transition-colors cursor-pointer"
            >
              Go
            </button>
          </div>
        </form>
      </div>

      {/* Declare Result Box (revealed after Go) */}
      {showDeclareBox && (
        <div className="ref-card p-6">
          <h4 className="text-[15px] font-bold text-[#242934] mb-4">Declare Result</h4>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
            <div className="sm:col-span-4">
              <label className="block text-[13px] font-medium text-[#495057] mb-1.5">
                {group === "disawar" ? "Jodi Number (00-99)" : "Panna"}
              </label>
              {group === "disawar" ? (
                <input
                  type="text"
                  maxLength={2}
                  value={panna}
                  onChange={(e) => handlePannaChange(e.target.value.replace(/\D/g, ""))}
                  placeholder="Enter 2-digit Jodi (e.g. 32)"
                  className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
                />
              ) : (
                <select
                  value={panna}
                  onChange={(e) => handlePannaChange(e.target.value)}
                  className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
                >
                  <option value="">Select panna</option>
                  {ALL_VALID_PANAS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {group !== "disawar" && (
              <div className="sm:col-span-3">
                <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Digit</label>
                <input
                  type="number"
                  value={digit}
                  onChange={(e) => setDigit(e.target.value)}
                  placeholder="Digit"
                  className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
                />
              </div>
            )}

            <div className="sm:col-span-3 flex gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={handleDeclare}
                className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-5 py-2 rounded transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Saving..." : "Save"}
              </button>
              <button
                type="button"
                onClick={() => setShowDeclareBox(false)}
                className="bg-[#f46a6a] hover:bg-[#e15555] text-white text-[13px] font-medium px-4 py-2 rounded transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Result History Table */}
      <div className="ref-card p-6">
        <h4 className="text-[15px] font-bold text-[#242934] mb-4">Game Result History</h4>
        <div className="mb-4 max-w-xs">
          <label className="block text-[13px] text-[#495057] mb-1.5">Select Result Date</label>
          <input
            type="date"
            value={historyDate}
            onChange={(e) => setHistoryDate(e.target.value)}
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
          />
        </div>

        <div className="overflow-x-auto border border-[#eff2f7] rounded">
          <table className="w-full border-collapse ref-table text-left">
            <thead>
              <tr>
                <th>#</th>
                <th>Game Name</th>
                <th>Result Date</th>
                <th>Open Declare Date</th>
                <th>Close Declare Date</th>
                <th>{group === "disawar" ? "Number" : "Open Pana"}</th>
                {group === "home" && <th>Close Pana</th>}
              </tr>
            </thead>
            <tbody>
              {loadingResults ? (
                <tr>
                  <td colSpan={group === "home" ? 7 : 6} className="text-center py-8 text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : results.length === 0 ? (
                <tr>
                  <td colSpan={group === "home" ? 7 : 6} className="text-center py-8 text-gray-500">
                    No results found for {historyDate}
                  </td>
                </tr>
              ) : (
                results.map((r, i) => {
                  const openStr = r.openResult?.single
                    ? `${r.openResult.single}-${r.openResult.digit ?? ""}`
                    : r.jodiDigit || "***-*";
                  const closeStr = r.closeResult?.single
                    ? `${r.closeResult.digit ?? ""}-${r.closeResult.single}`
                    : "*-***";

                  return (
                    <tr key={r._id}>
                      <td>{i + 1}</td>
                      <td className="font-medium">{r.marketId?.name || "-"}</td>
                      <td>{r.date}</td>
                      <td>{r.createdAt ? new Date(r.createdAt).toLocaleString("en-IN") : "-"}</td>
                      <td>{r.closeResult ? new Date(r.updatedAt || r.createdAt || "").toLocaleString("en-IN") : "N/A"}</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#1b8a4b] text-[15px]">{openStr}</span>
                          {r.openResult?.single && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleDeleteSession(r._id, "open")}
                                className="btn-xs bg-[#f46a6a] text-white hover:bg-[#e15555]"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditTarget({ result: r, session: "open" });
                                  setEditPanna(r.openResult?.single || "");
                                  setEditDigit(r.openResult?.digit || "");
                                }}
                                className="btn-xs bg-[#0a70f2] text-white hover:bg-[#085ed0]"
                              >
                                Edit
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                      {group === "home" && (
                        <td>
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-semibold text-[15px] ${
                                r.closeResult?.single ? "text-[#1b8a4b]" : "text-[#f46a6a]"
                              }`}
                            >
                              {closeStr}
                            </span>
                            {r.closeResult?.single && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSession(r._id, "close")}
                                  className="btn-xs bg-[#f46a6a] text-white hover:bg-[#e15555]"
                                >
                                  Delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditTarget({ result: r, session: "close" });
                                    setEditPanna(r.closeResult?.single || "");
                                    setEditDigit(r.closeResult?.digit || "");
                                  }}
                                  className="btn-xs bg-[#0a70f2] text-white hover:bg-[#085ed0]"
                                >
                                  Edit
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Result Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded shadow-xl max-w-md w-full p-6 space-y-4">
            <h5 className="text-[16px] font-bold text-[#242934]">
              Edit {editTarget.session.toUpperCase()} Result ({editTarget.result.marketId?.name})
            </h5>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Panna</label>
              <select
                value={editPanna}
                onChange={(e) => {
                  setEditPanna(e.target.value);
                  setEditDigit(getDigitFromPana(e.target.value));
                }}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              >
                <option value="">Select Panna</option>
                {ALL_VALID_PANAS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[13px] text-[#495057] mb-1">Digit</label>
              <input
                type="text"
                value={editDigit}
                onChange={(e) => setEditDigit(e.target.value)}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="px-4 py-2 rounded bg-gray-200 text-[#495057] text-[13px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleEditSave}
                className="px-4 py-2 rounded bg-[#0a70f2] text-white text-[13px]"
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
