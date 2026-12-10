"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import toast from "react-hot-toast";

export default function ClearDataPage() {
  const { token } = useAuth();
  const [dateTo, setDateTo] = useState(new Date().toISOString().split("T")[0]);
  const [busy, setBusy] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  const handleDownload = async (type: "bids" | "wallet") => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/export-data?type=${type}&dateTo=${dateTo}`, {
        headers: authHeaders,
      });
      const json = await res.json();
      if (!json.success) return toast.error("Export failed");
      const rows = json.data || [];
      if (rows.length === 0) return toast.error("No records to export");

      const keys = Object.keys(rows[0]);
      const csv = [
        keys.join(","),
        ...rows.map((r: Record<string, unknown>) =>
          keys.map((k) => JSON.stringify(r[k] ?? "")).join(",")
        ),
      ].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${type}-history-${dateTo}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Downloaded CSV");
    } catch {
      toast.error("Download failed");
    }
  };

  const handleCleanData = async () => {
    if (!confirm(`Permanently delete bet & wallet transaction records up to ${dateTo}?`)) return;
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/clear-data`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ dateTo }),
      });
      const json = await res.json();
      if (json.success) toast.success(json.message);
      else toast.error(json.message || "Clear failed");
    } catch {
      toast.error("Failed to clear data");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="ref-card p-6 max-w-3xl space-y-5">
      <h5 className="text-[16px] font-bold text-[#242934]">Clear Data</h5>
      <div className="max-w-xs">
        <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Date To</label>
        <input
          type="date"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
        />
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => handleDownload("bids")}
          className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-4 py-2 rounded"
        >
          Download Bid History
        </button>
        <button
          type="button"
          onClick={() => handleDownload("wallet")}
          className="bg-[#34c38f] hover:bg-[#2aa879] text-white text-[13px] font-medium px-4 py-2 rounded"
        >
          Download Wallet History
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={handleCleanData}
          className="bg-[#f46a6a] hover:bg-[#e15555] text-white text-[13px] font-medium px-4 py-2 rounded"
        >
          {busy ? "Cleaning..." : "Clean Data"}
        </button>
      </div>
    </div>
  );
}
