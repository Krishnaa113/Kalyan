"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";
import {
  Users,
  Gamepad2,
  Gavel,
  Trophy,
  Wallet,
  ArrowDownCircle,
  Banknote,
  Receipt,
  PlusCircle,
  UserCheck,
  UserPlus,
  AlertTriangle,
  Clock,
  Eye,
} from "lucide-react";

const ANK_COLORS = [
  "#0878dc",
  "#34c38f",
  "#50a5f1",
  "#f1b44c",
  "#9a16ca",
  "#f1673e",
  "#ea31ba",
  "#5a3cff",
  "#ff3c84",
  "#0dcebc",
];

interface DashboardData {
  totalUsers: number;
  totalMarkets: number;
  totalWalletHold: number;
  totalDistributedAmount: number;
  totalBetAmount: number;
  todayBetAmount: number;
  totalProfit: number;
  todayWin: number;
  todayDeposit: number;
  todayGatewayDeposit: number;
  depositAdmin: number;
  totalDeposit: number;
  todayWithdraw: number;
  totalWithdraw: number;
  todayNewUsers: number;
  pendingAutoDepositsCount: number;
  pendingManualDepositsCount: number;
  marketBets: {
    marketId: string;
    marketName: string;
    totalMarketBetAmount: number;
    todayMarketBetAmount: number;
  }[];
}

interface MarketItem {
  _id: string;
  market_name: string;
  open_time_ist?: string;
  close_time_ist?: string;
  display_group?: string;
}

interface UnapprovedUser {
  _id: string;
  name?: string;
  mobile?: string;
  email?: string;
  createdAt?: string;
  balance?: number;
  bettingEnabled?: boolean;
  transferEnabled?: boolean;
  disable?: boolean;
}

interface DepositReq {
  _id: string;
  userId?: { _id: string; name?: string; mobile?: string } | null;
  amount: number;
  utrNumber?: string;
  adminRemark?: string;
  status: string;
  paymentMethod?: string;
  createdAt: string;
}

export default function DashboardPage() {
  const { token } = useAuth();
  const [stats, setStats] = useState<DashboardData | null>(null);
  const [markets, setMarkets] = useState<MarketItem[]>([]);
  const [selectedMarketDetail, setSelectedMarketDetail] = useState("");
  const [ankMarketId, setAnkMarketId] = useState("");
  const [ankSession, setAnkSession] = useState("open");
  const [ankData, setAnkData] = useState<{ digit: string; totalBids: number; totalAmount: number }[]>(
    Array.from({ length: 10 }, (_, i) => ({ digit: String(i), totalBids: 0, totalAmount: 0 }))
  );
  const [unapprovedUsers, setUnapprovedUsers] = useState<UnapprovedUser[]>([]);
  const [autoDeposits, setAutoDeposits] = useState<DepositReq[]>([]);
  const [loading, setLoading] = useState(true);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  const fetchAll = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [dashRes, mktRes, unappRes, depRes] = await Promise.all([
        fetch(`${API_BASE_URL}/admin/dashboard`, { headers: authHeaders }),
        fetch(`${API_BASE_URL}/admin/markets/all`, { headers: authHeaders }),
        fetch(`${API_BASE_URL}/admin/users-unapproved`, { headers: authHeaders }),
        fetch(`${API_BASE_URL}/admin/deposit-requests?mode=auto&limit=50`, { headers: authHeaders }),
      ]);
      const [dashJson, mktJson, unappJson, depJson] = await Promise.all([
        dashRes.json(),
        mktRes.json(),
        unappRes.json(),
        depRes.json(),
      ]);

      if (dashJson.success) setStats(dashJson.data);
      if (mktJson.success) setMarkets(mktJson.data || []);
      if (unappJson.success) setUnapprovedUsers(unappJson.data || []);
      if (depJson.success) setAutoDeposits(depJson.data || []);
    } catch (e) {
      console.error(e);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [token]);

  const fetchSingleAnkBids = async () => {
    if (!token) return;
    try {
      const params = new URLSearchParams({
        date: new Date().toISOString().split("T")[0],
        session: ankSession,
      });
      if (ankMarketId) params.set("marketId", ankMarketId);
      const res = await fetch(`${API_BASE_URL}/admin/dashboard/single-ank-bids?${params.toString()}`, {
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) setAnkData(json.data);
    } catch {
      toast.error("Failed to load single ank bids");
    }
  };

  const toggleUserFlag = async (u: UnapprovedUser, field: "bettingEnabled" | "transferEnabled" | "disable") => {
    const nextVal = field === "disable" ? !u.disable : !u[field];
    try {
      const res = await fetch(`${API_BASE_URL}/users/update/${u._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ [field]: nextVal }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("User updated");
        setUnapprovedUsers((prev) =>
          prev.map((item) => (item._id === u._id ? { ...item, [field]: nextVal } : item))
        );
      } else {
        toast.error(json.message || "Update failed");
      }
    } catch {
      toast.error("Update failed");
    }
  };

  const handleDepositAction = async (id: string, action: "approve" | "reject") => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/deposit-request/${action}/${id}`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ adminRemark: action === "approve" ? "Accepted by Admin" : "Rejected by Admin" }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message);
        fetchAll();
      } else {
        toast.error(json.message || "Action failed");
      }
    } catch {
      toast.error("Action failed");
    }
  };

  const selectedMarketBid = stats?.marketBets?.find((m) => m.marketId === selectedMarketDetail);

  const statCards = [
    { label: "Total User", value: stats?.totalUsers ?? 0, icon: Users, href: "/users", blueVal: true },
    { label: "Games", value: stats?.totalMarkets ?? 0, icon: Gamepad2, href: "/games-management/game-name", blueVal: true },
    { label: "Today Bid", value: stats?.todayBetAmount ?? 0, icon: Gavel, href: "/reports/bid-history", blueVal: true },
    { label: "Today Win", value: stats?.todayWin ?? 0, icon: Trophy, href: "/reports/winning-report", blueVal: true },
    { label: "Today Deposit", value: stats?.todayDeposit ?? 0, icon: Wallet, href: "/reports/auto-deposit-history", blueVal: true },
    { label: "Today Withdraw", value: stats?.todayWithdraw ?? 0, icon: ArrowDownCircle, href: "/wallet/withdraw-request", blueVal: false },
    { label: "Total Wallet", value: stats?.totalWalletHold ?? 0, icon: Banknote, href: "/users", blueVal: true },
    { label: "Total Withdraw", value: stats?.totalWithdraw ?? 0, icon: Receipt, href: "/reports/withdraw-report", blueVal: true },
    { label: "Total Deposit", value: stats?.totalDeposit ?? 0, icon: PlusCircle, href: "/wallet/fund-request", blueVal: false },
    { label: "Deposit Admin", value: stats?.depositAdmin ?? 0, icon: UserCheck, href: "/wallet/amount-added-by-admin", blueVal: false },
    { label: "Today Getway Deposit", value: stats?.todayGatewayDeposit ?? 0, icon: PlusCircle, href: "/wallet/autopay-transaction", blueVal: false },
    { label: "Today New User", value: stats?.todayNewUsers ?? 0, icon: UserPlus, href: "/users", blueVal: false },
  ];

  const unapprovedColumns: ColumnDef<UnapprovedUser>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    {
      key: "user",
      label: "User",
      sortable: true,
      sortValue: (r) => r.name || "",
      render: (r) => (
        <Link href={`/users/${r._id}`} className="text-[#0a70f2] hover:underline font-medium">
          {r.name || "User"}
        </Link>
      ),
    },
    { key: "mobile", label: "Mobile", sortable: true, sortValue: (r) => r.mobile || "", render: (r) => r.mobile || "-" },
    { key: "email", label: "Email", sortable: true, sortValue: (r) => r.email || "", render: (r) => r.email || "-" },
    {
      key: "date",
      label: "Date",
      sortable: true,
      sortValue: (r) => r.createdAt || "",
      render: (r) => (r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-"),
    },
    { key: "balance", label: "Balance", sortable: true, sortValue: (r) => r.balance || 0, render: (r) => r.balance ?? 0 },
    {
      key: "betting",
      label: "Betting",
      sortable: true,
      sortValue: (r) => (r.bettingEnabled !== false ? 1 : 0),
      render: (r) => (
        <button
          type="button"
          onClick={() => toggleUserFlag(r, "bettingEnabled")}
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
            r.bettingEnabled !== false ? "bg-blue-50 text-[#0a70f2]" : "bg-red-50 text-[#f46a6a]"
          }`}
        >
          {r.bettingEnabled !== false ? "Yes" : "No"}
        </button>
      ),
    },
    {
      key: "transfer",
      label: "Transfer",
      sortable: true,
      sortValue: (r) => (r.transferEnabled ? 1 : 0),
      render: (r) => (
        <button
          type="button"
          onClick={() => toggleUserFlag(r, "transferEnabled")}
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
            r.transferEnabled ? "bg-blue-50 text-[#0a70f2]" : "bg-red-50 text-[#f46a6a]"
          }`}
        >
          {r.transferEnabled ? "Yes" : "No"}
        </button>
      ),
    },
    {
      key: "active",
      label: "Active",
      sortable: true,
      sortValue: (r) => (!r.disable ? 1 : 0),
      render: (r) => (
        <button
          type="button"
          onClick={() => toggleUserFlag(r, "disable")}
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
            !r.disable ? "bg-blue-50 text-[#0a70f2]" : "bg-red-50 text-[#f46a6a]"
          }`}
        >
          {!r.disable ? "Yes" : "No"}
        </button>
      ),
    },
    {
      key: "action",
      label: "Action",
      sortable: false,
      render: (r) => (
        <Link href={`/users/${r._id}`} className="text-[#0a70f2] hover:text-[#085ed0]" title="View User">
          <Eye size={16} />
        </Link>
      ),
    },
  ];

  const depositColumns: ColumnDef<DepositReq>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    {
      key: "name",
      label: "User Name",
      sortable: true,
      sortValue: (r) => r.userId?.name || "",
      render: (r) =>
        r.userId ? (
          <Link href={`/users/${r.userId._id}`} className="text-[#0a70f2] hover:underline font-medium">
            {r.userId.name || r.userId.mobile}
          </Link>
        ) : (
          "-"
        ),
    },
    { key: "amount", label: "Amount", sortable: true, sortValue: (r) => r.amount, render: (r) => `₹${r.amount}` },
    { key: "reqNo", label: "Request No.", sortable: true, sortValue: (r) => r.utrNumber || "", render: (r) => r.utrNumber || "-" },
    { key: "txnId", label: "Txn Id", sortable: false, render: (r) => r.paymentMethod || "-" },
    { key: "remark", label: "Reject Remark", sortable: false, render: (r) => (r.status === "REJECTED" ? r.adminRemark || "" : "") },
    {
      key: "date",
      label: "Date",
      sortable: true,
      sortValue: (r) => r.createdAt,
      render: (r) => new Date(r.createdAt).toLocaleString("en-IN", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }),
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => (
        <span
          className={`px-2 py-0.5 rounded text-[11px] font-semibold text-white ${
            r.status === "APPROVED" ? "bg-[#34c38f]" : r.status === "REJECTED" ? "bg-[#f46a6a]" : "bg-[#f1b44c]"
          }`}
        >
          {r.status === "APPROVED" ? "Accepted" : r.status === "REJECTED" ? "Rejected" : "Pending"}
        </span>
      ),
    },
    {
      key: "action",
      label: "Action",
      sortable: false,
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={r.status !== "PENDING"}
            onClick={() => handleDepositAction(r._id, "approve")}
            className="btn-xs border border-[#9a86ea] text-[#6d5ce6] disabled:opacity-40 hover:bg-indigo-50"
          >
            Accept
          </button>
          <button
            type="button"
            disabled={r.status !== "PENDING"}
            onClick={() => handleDepositAction(r._id, "reject")}
            className="btn-xs border border-[#f59898] text-[#f46a6a] disabled:opacity-40 hover:bg-red-50"
          >
            Reject
          </button>
        </div>
      ),
    },
  ];

  const todayDisplay = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  return (
    <div className="space-y-6">
      {/* Page Title & Breadcrumb */}
      <div className="flex items-center justify-between">
        <h4 className="text-[16px] font-bold text-[#242934] uppercase">DASHBOARD</h4>
        <div className="text-[13px] text-[#74788d]">
          <span>Dashboards</span> <span className="mx-1">/</span> <span className="text-[#495057]">Dashboard</span>
        </div>
      </div>

      {/* 12 Stat Cards Container */}
      <div className="ref-card p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.label}
                href={card.href}
                className="flex items-center justify-between rounded-[12px] border-[1.5px] border-[#0a70f2] bg-white px-5 py-4 hover:shadow-md transition-shadow"
              >
                <div>
                  <p className="text-[13px] font-medium text-[#495057]">{card.label}</p>
                  <h4
                    className={`mt-2 text-[22px] font-bold ${
                      card.blueVal ? "text-[#0a70f2]" : "text-[#242934]"
                    }`}
                  >
                    {loading ? "..." : card.value}
                  </h4>
                </div>
                <div className="h-12 w-12 rounded-full bg-[#0a70f2] text-white flex items-center justify-center shrink-0">
                  <Icon size={22} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Two Deposit Alert Banners */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-[12px] bg-gradient-to-r from-[#e53844] to-[#df4a56] text-white p-5 shadow flex items-center justify-between">
          <div>
            <p className="text-[14px] font-semibold flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-white/80 inline-block" />
              Auto Deposit Request Pending
            </p>
            <h3 className="text-[24px] font-bold mt-2">
              {stats?.pendingAutoDepositsCount ?? 0} Pending
            </h3>
            <Link
              href="/wallet/autopay-transaction"
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white text-[#e53844] text-[12px] font-semibold px-4 py-1.5 hover:bg-white/90"
            >
              <Eye size={13} />
              View Requests
            </Link>
          </div>
          <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <AlertTriangle size={22} />
          </div>
        </div>

        <div className="rounded-[12px] bg-gradient-to-r from-[#f47a1f] to-[#f78a26] text-white p-5 shadow flex items-center justify-between">
          <div>
            <p className="text-[14px] font-semibold flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-white/80 inline-block" />
              Manual Deposit Request Pending
            </p>
            <h3 className="text-[24px] font-bold mt-2">
              {stats?.pendingManualDepositsCount ?? 0} Pending
            </h3>
            <Link
              href="/wallet/fund-request"
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white text-[#f47a1f] text-[12px] font-semibold px-4 py-1.5 hover:bg-white/90"
            >
              <Eye size={13} />
              View Requests
            </Link>
          </div>
          <div className="h-12 w-12 rounded-full bg-white/20 flex items-center justify-center shrink-0">
            <Clock size={22} />
          </div>
        </div>
      </div>

      {/* Market Bid Details & Total Bids On Single Ank */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 ref-card p-5">
          <h5 className="text-[15px] font-bold text-[#242934] mb-4">Market Bid Details</h5>
          <label className="block text-[13px] text-[#495057] mb-1.5">Game Name</label>
          <select
            value={selectedMarketDetail}
            onChange={(e) => setSelectedMarketDetail(e.target.value)}
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white text-[#242934] outline-none focus:border-[#0a70f2]"
          >
            <option value="">-Select Game Name-</option>
            {markets.map((m) => (
              <option key={m._id} value={m._id}>
                {m.market_name}
              </option>
            ))}
          </select>
          <div className="mt-5">
            <h3 className="text-[24px] font-semibold text-[#495057]">
              {selectedMarketDetail ? `₹${selectedMarketBid?.todayMarketBetAmount ?? 0}` : "N/A"}
            </h3>
            <p className="text-[12px] text-[#74788d]">Market Amount</p>
          </div>
        </div>

        <div className="lg:col-span-6 ref-card p-5">
          <h5 className="text-[15px] font-bold text-[#242934] mb-4">
            Total Bids On Single Ank Of Date {todayDisplay}
          </h5>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-5">
              <label className="block text-[13px] text-[#495057] mb-1.5">Game Name</label>
              <select
                value={ankMarketId}
                onChange={(e) => setAnkMarketId(e.target.value)}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white text-[#242934] outline-none focus:border-[#0a70f2]"
              >
                <option value="">-Select Game Name-</option>
                {markets.map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.market_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-4">
              <label className="block text-[13px] text-[#495057] mb-1.5">Market Time</label>
              <select
                value={ankSession}
                onChange={(e) => setAnkSession(e.target.value)}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white text-[#242934] outline-none focus:border-[#0a70f2]"
              >
                <option value="open">Open</option>
                <option value="close">Close</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={fetchSingleAnkBids}
                className="w-full bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium py-2 rounded transition-colors cursor-pointer"
              >
                Get
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 10 Color-Coded Ank Cards (5 columns x 2 rows) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {ankData.map((item, idx) => {
          const color = ANK_COLORS[idx % ANK_COLORS.length];
          return (
            <div
              key={item.digit}
              style={{ borderColor: color }}
              className="rounded-[12px] border-2 bg-white text-center overflow-hidden shadow-sm"
            >
              <div style={{ backgroundColor: color }} className="py-1.5 px-3 text-white text-[13px] font-semibold">
                Total Bids {item.totalBids}
              </div>
              <div className="py-3 px-2">
                <h2 className="text-[26px] font-semibold text-[#1a1a1a]">{item.totalAmount}</h2>
                <p className="text-[12px] text-[#495057]">Total Bid Amount</p>
              </div>
              <div style={{ backgroundColor: color }} className="py-1 px-2 text-white text-[13px] font-medium">
                Ank {item.digit}
              </div>
            </div>
          );
        })}
      </div>

      {/* Un-Approved Users List Table */}
      <AdminDataTable
        title="Un-Approved Users List"
        data={unapprovedUsers}
        columns={unapprovedColumns}
        loading={loading}
        getSearchText={(u) => `${u.name || ""} ${u.mobile || ""} ${u.email || ""}`}
      />

      {/* Fund Request Auto Deposit History Table */}
      <AdminDataTable
        title="Fund Request Auto Deposit History"
        data={autoDeposits}
        columns={depositColumns}
        loading={loading}
        getSearchText={(d) => `${d.userId?.name || ""} ${d.userId?.mobile || ""} ${d.utrNumber || ""}`}
      />
    </div>
  );
}
