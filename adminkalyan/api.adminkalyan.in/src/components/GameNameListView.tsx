"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import RightDrawerModal from "@/components/RightDrawerModal";
import toast from "react-hot-toast";

interface Market {
  _id: string;
  market_name: string;
  name_hindi?: string;
  open_time: string;
  close_time: string;
  open_time_ist?: string;
  close_time_ist?: string;
  status?: boolean;
  is_closed?: boolean;
  is_open_now?: boolean;
  display_group?: string;
  monday?: number;
  tuesday?: number;
  wednesday?: number;
  thursday?: number;
  friday?: number;
  saturday?: number;
  sunday?: number;
}

const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;

function toHHMM(str: string | undefined): string {
  if (!str) return "10:00";
  const part = str.includes(" ") ? str.split(" ")[1] : str;
  const match = part.match(/^(\d{1,2}):(\d{2})/);
  if (match) return `${match[1].padStart(2, "0")}:${match[2]}`;
  return "10:00";
}

function format12h(str: string | undefined): string {
  if (!str) return "--";
  const part = str.includes(" ") ? str.split(" ")[1] : str;
  const [hStr, mStr] = part.split(":");
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return str;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
}

type MarketGroup = "home" | "starline" | "disawar";
const GROUP_LABELS: Record<MarketGroup, string> = { home: "Main Market", starline: "Starline", disawar: "Gali Disawar" };

export default function GameNameListView({
  group,
  title,
}: {
  group: MarketGroup;
  title: string;
}) {
  const { token } = useAuth();
  const [markets, setMarkets] = useState<Market[]>([]);
  const [loading, setLoading] = useState(true);

  const [addOpen, setAddOpen] = useState(false);
  const [editItem, setEditItem] = useState<Market | null>(null);
  const [offDayItem, setOffDayItem] = useState<Market | null>(null);

  const [formName, setFormName] = useState("");
  const [formHindi, setFormHindi] = useState("");
  const [formOpenTime, setFormOpenTime] = useState("10:00");
  const [formCloseTime, setFormCloseTime] = useState("12:00");
  const [formGroup, setFormGroup] = useState<MarketGroup>(group);
  const [saving, setSaving] = useState(false);

  const [dayConfig, setDayConfig] = useState<
    Record<string, { enabled: boolean; open: string; close: string }>
  >({});

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  const fetchMarkets = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/markets/all`, { headers: authHeaders });
      const json = await res.json();
      if (json.success) {
        setMarkets((json.data || []).filter((m: Market) => (m.display_group || "home") === group));
      }
    } catch {
      toast.error("Failed to fetch games");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarkets();
  }, [token, group]);

  const openAddModal = () => {
    setFormName("");
    setFormHindi("");
    setFormOpenTime("10:00");
    setFormCloseTime("12:00");
    setAddOpen(true);
  };

  const openEditModal = (m: Market) => {
    setEditItem(m);
    setFormName(m.market_name);
    setFormHindi(m.name_hindi || "");
    setFormOpenTime(toHHMM(m.open_time));
    setFormCloseTime(toHHMM(m.close_time));
    setFormGroup(group);
  };

  const openOffDayModal = (m: Market) => {
    setOffDayItem(m);
    const openDef = toHHMM(m.open_time);
    const closeDef = toHHMM(m.close_time);
    const cfg: Record<string, { enabled: boolean; open: string; close: string }> = {};
    DAYS.forEach((d) => {
      cfg[d] = {
        enabled: m[d] !== 0,
        open: openDef,
        close: closeDef,
      };
    });
    setDayConfig(cfg);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return toast.error("Game Name is required");
    setSaving(true);
    try {
      const today = new Date().toISOString().split("T")[0];
      const res = await fetch(`${API_BASE_URL}/admin/markets`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          name: formName.trim(),
          nameHindi: formHindi.trim(),
          openTime: `${today} ${formOpenTime}:00`,
          closeTime: `${today} ${formCloseTime || formOpenTime}:00`,
          displayGroup: group,
          isStarline: group === "starline",
          status: true,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Game added successfully");
        setAddOpen(false);
        fetchMarkets();
      } else {
        toast.error(json.message || "Failed to add game");
      }
    } catch {
      toast.error("Error adding game");
    } finally {
      setSaving(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editItem) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/update-market/${editItem._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({
          name: formName.trim(),
          nameHindi: formHindi.trim(),
          openTime: formOpenTime,
          closeTime: formCloseTime || formOpenTime,
          displayGroup: formGroup,
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(formGroup === group ? "Game updated successfully" : `Game moved to ${GROUP_LABELS[formGroup]}`);
        setEditItem(null);
        fetchMarkets();
      } else {
        toast.error(json.message || "Update failed");
      }
    } catch {
      toast.error("Error updating game");
    } finally {
      setSaving(false);
    }
  };

  const handleOffDaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offDayItem) return;
    setSaving(true);
    try {
      const dayPayload: Record<string, number> = {};
      DAYS.forEach((d) => {
        dayPayload[d] = dayConfig[d]?.enabled ? 1 : 0;
      });
      const res = await fetch(`${API_BASE_URL}/admin/update-market/${offDayItem._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ dayConfiguration: dayPayload }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Market Off Day updated");
        setOffDayItem(null);
        fetchMarkets();
      } else {
        toast.error(json.message || "Failed to update");
      }
    } catch {
      toast.error("Error updating off days");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (m: Market) => {
    const nextStatus = !m.status;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/update-market/${m._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ status: nextStatus }),
      });
      const json = await res.json();
      if (json.success) {
        setMarkets((prev) => prev.map((x) => (x._id === m._id ? { ...x, status: nextStatus } : x)));
        toast.success(`Game ${nextStatus ? "activated" : "deactivated"}`);
      }
    } catch {
      toast.error("Toggle failed");
    }
  };

  const handleToggleClosed = async (m: Market) => {
    const nextClosed = !m.is_closed;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/update-market/${m._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ isClosed: nextClosed }),
      });
      const json = await res.json();
      if (json.success) {
        setMarkets((prev) => prev.map((x) => (x._id === m._id ? { ...x, is_closed: nextClosed } : x)));
        toast.success(nextClosed ? "Market closed" : "Market opened");
      }
    } catch {
      toast.error("Failed to toggle market status");
    }
  };

  const handleDelete = async (m: Market) => {
    if (!confirm(`Delete ${m.market_name}?`)) return;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/markets/${m._id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Game deleted");
        fetchMarkets();
      } else {
        toast.error(json.message || "Delete failed");
      }
    } catch {
      toast.error("Delete failed");
    }
  };

  const columns: ColumnDef<Market>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    { key: "name", label: "Game Name", sortable: true, sortValue: (r) => r.market_name, render: (r) => r.market_name },
    {
      key: "hindi",
      label: "Game Name Hindi",
      sortable: true,
      sortValue: (r) => r.name_hindi || "",
      render: (r) => r.name_hindi || r.market_name,
    },
    ...(group === "home"
      ? [
          {
            key: "open",
            label: "Today Open",
            sortable: true,
            sortValue: (r: Market) => r.open_time,
            render: (r: Market) => format12h(r.open_time),
          },
          {
            key: "close",
            label: "Today Close",
            sortable: true,
            sortValue: (r: Market) => r.close_time,
            render: (r: Market) => format12h(r.close_time),
          },
        ]
      : [
          {
            key: "open",
            label: "Open Time",
            sortable: true,
            sortValue: (r: Market) => r.open_time,
            render: (r: Market) => format12h(r.open_time),
          },
        ]),
    {
      key: "active",
      label: group === "home" ? "Active" : "Status",
      sortable: true,
      sortValue: (r) => (r.status ? 1 : 0),
      render: (r) => (
        <button
          type="button"
          onClick={() => handleToggleActive(r)}
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
            r.status ? "bg-blue-50 text-[#0a70f2]" : "bg-red-50 text-[#f46a6a]"
          }`}
        >
          {r.status ? "Yes" : "No"}
        </button>
      ),
    },
    {
      key: "marketStatus",
      label: "Market Status",
      sortable: false,
      render: (r) => (
        <span
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
            !r.is_closed ? "bg-blue-50 text-[#0a70f2]" : "bg-red-50 text-[#f46a6a]"
          }`}
        >
          {group === "home" ? (!r.is_closed ? "Open Today" : "Closed") : !r.is_closed ? "Market Open" : "Market Close"}
        </span>
      ),
    },
    {
      key: "action",
      label: "Action",
      sortable: false,
      render: (r) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEditModal(r)}
            className="btn-xs bg-[#0a70f2] text-white hover:bg-[#085ed0]"
          >
            Edit
          </button>
          {group === "home" ? (
            <button
              type="button"
              onClick={() => openOffDayModal(r)}
              className="btn-xs bg-[#0a70f2] text-white hover:bg-[#085ed0]"
            >
              market off day
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleToggleClosed(r)}
              className="btn-xs bg-[#34c38f] text-white hover:bg-[#2aa879]"
            >
              {!r.is_closed ? "Market Close" : "Market Open"}
            </button>
          )}
          <button
            type="button"
            onClick={() => handleDelete(r)}
            className="btn-xs bg-[#f46a6a] text-white hover:bg-[#e15555]"
          >
            Delete
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminDataTable
        title={title}
        headerRight={
          <button
            type="button"
            onClick={openAddModal}
            className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-4 py-2 rounded transition-colors cursor-pointer"
          >
            Add Game
          </button>
        }
        data={markets}
        columns={columns}
        loading={loading}
        getSearchText={(m) => `${m.market_name} ${m.name_hindi || ""}`}
      />

      {/* Add Game Right Drawer */}
      <RightDrawerModal open={addOpen} title="Add Game" onClose={() => setAddOpen(false)}>
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#495057] mb-1">Game Name</label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Enter Game Name"
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#495057] mb-1">Game Name Hindi</label>
            <input
              type="text"
              value={formHindi}
              onChange={(e) => setFormHindi(e.target.value)}
              placeholder="Enter Game Name In Hindi"
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#495057] mb-1">Open Time</label>
              <input
                type="time"
                value={formOpenTime}
                onChange={(e) => setFormOpenTime(e.target.value)}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#495057] mb-1">Close Time</label>
              <input
                type="time"
                value={formCloseTime}
                onChange={(e) => setFormCloseTime(e.target.value)}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-5 py-2 rounded cursor-pointer"
            >
              {saving ? "Saving..." : "Submit"}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormName("");
                setFormHindi("");
              }}
              className="bg-[#f46a6a] hover:bg-[#e15555] text-white text-[13px] font-medium px-4 py-2 rounded"
            >
              Reset
            </button>
          </div>
        </form>
      </RightDrawerModal>

      {/* Edit Game Right Drawer */}
      <RightDrawerModal open={!!editItem} title="Update Game" onClose={() => setEditItem(null)}>
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#495057] mb-1">Game Name</label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Enter Game Name"
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#495057] mb-1">Game Name Hindi</label>
            <input
              type="text"
              value={formHindi}
              onChange={(e) => setFormHindi(e.target.value)}
              placeholder="Enter Game Name In Hindi"
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[13px] font-medium text-[#495057] mb-1">Open Time</label>
              <input
                type="time"
                value={formOpenTime}
                onChange={(e) => setFormOpenTime(e.target.value)}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-medium text-[#495057] mb-1">Close Time</label>
              <input
                type="time"
                value={formCloseTime}
                onChange={(e) => setFormCloseTime(e.target.value)}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
              />
            </div>
          </div>
          <div>
            <label htmlFor="edit-market-group" className="block text-[13px] font-medium text-[#495057] mb-1">Group</label>
            <select
              id="edit-market-group"
              value={formGroup}
              onChange={(e) => setFormGroup(e.target.value as MarketGroup)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2] bg-white"
            >
              {(Object.keys(GROUP_LABELS) as MarketGroup[]).map((g) => (
                <option key={g} value={g}>{GROUP_LABELS[g]}</option>
              ))}
            </select>
            {formGroup !== group && (
              <p className="text-[12px] text-[#b45309] mt-1">
                Moves this market to {GROUP_LABELS[formGroup]}: the app tab, the games users can play and the Game Rates page
                that pays winners all change. Past results stay.
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-5 py-2 rounded cursor-pointer"
          >
            {saving ? "Updating..." : "Update"}
          </button>
        </form>
      </RightDrawerModal>

      {/* Market Off Day Right Drawer */}
      <RightDrawerModal open={!!offDayItem} title="Market Off Day" onClose={() => setOffDayItem(null)}>
        <form onSubmit={handleOffDaySubmit} className="space-y-4">
          {DAYS.map((day) => {
            const d = dayConfig[day] || { enabled: true, open: "10:00", close: "12:00" };
            return (
              <div key={day} className="border-b border-gray-100 pb-3">
                <label className="inline-flex items-center gap-2 font-medium text-[13px] text-[#242934] capitalize mb-2">
                  <input
                    type="checkbox"
                    checked={d.enabled}
                    onChange={(e) =>
                      setDayConfig((prev) => ({ ...prev, [day]: { ...d, enabled: e.target.checked } }))
                    }
                    className="h-4 w-4 accent-[#0a70f2]"
                  />
                  {day}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="block text-[11px] text-[#74788d] mb-1">Open Time</span>
                    <input
                      type="time"
                      value={d.open}
                      onChange={(e) =>
                        setDayConfig((prev) => ({ ...prev, [day]: { ...d, open: e.target.value } }))
                      }
                      className="w-full border border-[#ced4da] rounded px-2.5 py-1.5 text-[12px]"
                    />
                  </div>
                  <div>
                    <span className="block text-[11px] text-[#74788d] mb-1">Close Time</span>
                    <input
                      type="time"
                      value={d.close}
                      onChange={(e) =>
                        setDayConfig((prev) => ({ ...prev, [day]: { ...d, close: e.target.value } }))
                      }
                      className="w-full border border-[#ced4da] rounded px-2.5 py-1.5 text-[12px]"
                    />
                  </div>
                </div>
              </div>
            );
          })}
          <button
            type="submit"
            disabled={saving}
            className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-5 py-2 rounded cursor-pointer"
          >
            {saving ? "Saving..." : "Submit"}
          </button>
        </form>
      </RightDrawerModal>
    </div>
  );
}
