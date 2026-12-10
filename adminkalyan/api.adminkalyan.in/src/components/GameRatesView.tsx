"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import toast from "react-hot-toast";

type GroupKey = "main" | "starline" | "disawar";

interface RatePair {
  key: string;
  label: string;
  v1: number;
  v2: number;
}

const DEFAULT_RATES: Record<GroupKey, RatePair[]> = {
  main: [
    { key: "singleDigit", label: "Single Digit", v1: 10, v2: 100 },
    { key: "jodiDigit", label: "Jodi Digit", v1: 10, v2: 1000 },
    { key: "singlePana", label: "Single Pana", v1: 10, v2: 1600 },
    { key: "doublePana", label: "Double Pana", v1: 10, v2: 3200 },
    { key: "triplePana", label: "Tripple Pana", v1: 10, v2: 7000 },
    { key: "halfSangam", label: "Half Sangam", v1: 10, v2: 10000 },
    { key: "fullSangam", label: "Full Sangam", v1: 10, v2: 100000 },
  ],
  starline: [
    { key: "singleDigit", label: "Single Digit", v1: 10, v2: 100 },
    { key: "singlePana", label: "Single Pana", v1: 10, v2: 1500 },
    { key: "doublePana", label: "Double Pana", v1: 10, v2: 3000 },
    { key: "triplePana", label: "Tripple Pana", v1: 10, v2: 7000 },
  ],
  disawar: [
    { key: "singleDigit", label: "Single Digit", v1: 10, v2: 90 },
    { key: "jodiDigit", label: "Jodi Digit", v1: 10, v2: 1000 },
  ],
};

export default function GameRatesView({ group }: { group: GroupKey }) {
  const { token } = useAuth();
  const [pairs, setPairs] = useState<RatePair[]>(DEFAULT_RATES[group]);
  const [saving, setSaving] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE_URL}/company`, { headers: authHeaders })
      .then((r) => r.json())
      .then((json) => {
        const saved = json?.data?.gameRates?.[group];
        if (saved) {
          setPairs((prev) =>
            prev.map((p) => ({
              ...p,
              v1: saved[p.key]?.v1 ?? p.v1,
              v2: saved[p.key]?.v2 ?? p.v2,
            }))
          );
        }
      })
      .catch(() => {});
  }, [token, group]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const rateObj: Record<string, { v1: number; v2: number }> = {};
      pairs.forEach((p) => {
        rateObj[p.key] = { v1: Number(p.v1), v2: Number(p.v2) };
      });

      const res = await fetch(`${API_BASE_URL}/admin/company`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ gameRates: { [group]: rateObj } }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Game rates updated successfully");
      } else {
        toast.error(json.message || "Update failed");
      }
    } catch {
      toast.error("Error updating game rates");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ref-card p-6 max-w-4xl">
      <h4 className="text-[16px] font-bold text-[#242934] mb-5">Add Games Rate</h4>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pairs.map((p, idx) => (
            <React.Fragment key={p.key}>
              <div>
                <label className="block text-[13px] font-medium text-[#495057] mb-1">
                  {p.label} Value 1
                </label>
                <input
                  type="number"
                  value={p.v1}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setPairs((prev) => prev.map((x, i) => (i === idx ? { ...x, v1: val } : x)));
                  }}
                  placeholder={`Enter ${p.label} Value`}
                  className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-medium text-[#495057] mb-1">
                  {p.label} Value 2
                </label>
                <input
                  type="number"
                  value={p.v2}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setPairs((prev) => prev.map((x, i) => (i === idx ? { ...x, v2: val } : x)));
                  }}
                  placeholder={`Enter ${p.label} Value`}
                  className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
                />
              </div>
            </React.Fragment>
          ))}
        </div>
        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-6 py-2 rounded transition-colors cursor-pointer disabled:opacity-60"
          >
            {saving ? "Submitting..." : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
}
