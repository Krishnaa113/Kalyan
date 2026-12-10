"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import AddMoneyModal from "./AddMoneyModal";
import DeductMoneyModal from "./DeductMoneyModal";
import toast from "react-hot-toast";
import { Phone, MessageCircle } from "lucide-react";

interface UserDetailsResponse {
  user: {
    _id: string;
    name?: string;
    email?: string;
    mobile?: string;
    disable?: boolean;
    bettingEnabled?: boolean;
    transferEnabled?: boolean;
    securityPin?: string;
    createdAt?: string;
    lastLogin?: string;
    address?: {
      district?: string;
      flatNo?: string;
      lane1?: string;
      lane2?: string;
      area?: string;
      pinCode?: string;
      state?: string;
    };
    upiDetails?: { phonePe?: string; googlePay?: string; paytm?: string };
  };
  wallet: { totalBalance: number } | null;
  bankAccounts: {
    bankName?: string;
    accountHolderName?: string;
    accountNumber?: string;
    ifscCode?: string;
    upiId?: string;
    mobileNumber?: string;
    type?: string;
  }[];
  withdrawRequests: {
    _id: string;
    amount: number;
    createdAt: string;
    status: string;
  }[];
  bets: {
    _id: string;
    marketId?: { name?: string } | null;
    gameName: string;
    session?: string;
    betNumber?: string;
    amount: number;
    winAmount: number;
    status: string;
    date: string;
    createdAt: string;
  }[];
  transactions: {
    _id: string;
    amount: number;
    type: string;
    title: string;
    description?: string;
    createdAt: string;
  }[];
  summary: {
    totalDeposit: number;
    todayDeposit: number;
    totalWithdrawal: number;
    todayWithdrawal: number;
    totalBet: number;
    todayBet: number;
    totalWin: number;
    todayWin: number;
  };
}

export default function UserDetailPage() {
  const params = useParams();
  const userId = params?.userId as string;
  const { token } = useAuth();
  const [data, setData] = useState<UserDetailsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [txnTab, setTxnTab] = useState<"all" | "credit" | "debit">("all");
  const [winDate, setWinDate] = useState(new Date().toISOString().split("T")[0]);
  const [isAddMoneyOpen, setIsAddMoneyOpen] = useState(false);
  const [isDeductMoneyOpen, setIsDeductMoneyOpen] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  const fetchDetails = async () => {
    if (!token || !userId) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${userId}`, { headers: authHeaders });
      const json = await res.json();
      if (json.success && json.data?.user) {
        setData(json.data);
      } else {
        toast.error(json.message || "Failed to load user details");
      }
    } catch {
      toast.error("Error loading user details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetails();
  }, [token, userId]);

  const toggleFlag = async (field: "bettingEnabled" | "transferEnabled" | "disable") => {
    if (!data) return;
    const u = data.user;
    const nextVal = field === "disable" ? !u.disable : !u[field];
    try {
      const res = await fetch(`${API_BASE_URL}/users/update/${u._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ [field]: nextVal }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Updated");
        fetchDetails();
      }
    } catch {
      toast.error("Update failed");
    }
  };

  const handleChangePin = async () => {
    if (!data) return;
    const pin = prompt("Enter new 4-digit Security Pin:", data.user.securityPin || "1234");
    if (!pin) return;
    try {
      const res = await fetch(`${API_BASE_URL}/users/update/${data.user._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ securityPin: pin }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Security Pin updated");
        fetchDetails();
      }
    } catch {
      toast.error("Failed to update Security Pin");
    }
  };

  const handleForceLogout = async () => {
    if (!data) return;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/users/${data.user._id}/logout`, {
        method: "POST",
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) toast.success(json.message);
    } catch {
      toast.error("Failed to force logout");
    }
  };

  if (loading || !data) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#0a70f2] border-t-transparent" />
      </div>
    );
  }

  const { user, wallet, bankAccounts, withdrawRequests, bets, transactions, summary } = data;
  const primaryBank = bankAccounts[0];

  const creditTypes = new Set(["DEPOSIT", "WINNING", "BONUS", "COMMISSION", "REFUND", "SIGNUP_BONUS", "REFERRAL_BONUS", "ADMIN_CREDIT"]);
  const filteredTxns = transactions.filter((t) => {
    if (txnTab === "credit") return creditTypes.has(t.type);
    if (txnTab === "debit") return !creditTypes.has(t.type);
    return true;
  });

  const winningBets = bets.filter((b) => b.status === "WIN" && (!winDate || b.date === winDate));

  const withdrawColumns: ColumnDef<(typeof withdrawRequests)[0]>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    { key: "amt", label: "Request Amount", sortable: true, sortValue: (r) => r.amount, render: (r) => r.amount },
    { key: "req", label: "Request No.", sortable: false, render: (r) => r._id.slice(-7) },
    { key: "date", label: "Request Date", sortable: false, render: (r) => new Date(r.createdAt).toLocaleString("en-IN") },
    { key: "status", label: "Status", sortable: false, render: (r) => r.status },
  ];

  const bidColumns: ColumnDef<(typeof bets)[0]>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    { key: "game", label: "Game Name", sortable: true, sortValue: (r) => r.marketId?.name || "", render: (r) => r.marketId?.name || "-" },
    { key: "type", label: "Game Type", sortable: true, sortValue: (r) => r.gameName, render: (r) => r.gameName },
    { key: "sess", label: "Session", sortable: false, render: (r) => (r.session || "").toUpperCase() },
    { key: "digits", label: "Digits", sortable: false, render: (r) => r.betNumber || "-" },
    { key: "pts", label: "Points", sortable: true, sortValue: (r) => r.amount, render: (r) => r.amount },
    { key: "date", label: "Date", sortable: false, render: (r) => new Date(r.createdAt).toLocaleString("en-IN") },
  ];

  const txnColumns: ColumnDef<(typeof transactions)[0]>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    {
      key: "amt",
      label: "Amount",
      sortable: true,
      sortValue: (r) => r.amount,
      render: (r) => {
        const isCredit = creditTypes.has(r.type);
        return (
          <span className={isCredit ? "text-[#34c38f] font-semibold" : "text-[#f46a6a] font-semibold"}>
            {isCredit ? `+ ${r.amount} ₹` : `- ${r.amount} ₹`}
          </span>
        );
      },
    },
    { key: "note", label: "Transaction Note", sortable: false, render: (r) => r.title || r.type },
    { key: "tnote", label: "Transfer Note", sortable: false, render: (r) => r.description || "N/A" },
    { key: "date", label: "Date", sortable: false, render: (r) => new Date(r.createdAt).toLocaleString("en-IN") },
    { key: "req", label: "Tx Req. No.", sortable: false, render: (r) => r._id.slice(-7) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h4 className="text-[16px] font-bold text-[#242934] uppercase">USER DETAILS</h4>
        <div className="text-[13px] text-[#74788d]">
          <span>User Management</span> <span className="mx-1">/</span> <span className="text-[#495057]">User Details</span>
        </div>
      </div>

      {/* Top Row: Left Profile Card + Right Personal Information */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 ref-card overflow-hidden">
          <div className="bg-[#d6e4ff] p-4 flex items-start justify-between">
            <div>
              <h5 className="text-[15px] font-semibold text-[#0a70f2]">{user.name || "User"}</h5>
              <div className="flex items-center gap-2 text-[12px] text-[#0a70f2] mt-1">
                <span>{user.mobile || "-"}</span>
                {user.mobile && (
                  <>
                    <a href={`tel:91${user.mobile}`}><Phone size={13} /></a>
                    <a href={`https://wa.me/91${user.mobile}`} target="_blank" rel="noreferrer"><MessageCircle size={13} /></a>
                  </>
                )}
              </div>
            </div>
            <div className="text-right space-y-1 text-[12px]">
              <div>
                Active:{" "}
                <button
                  type="button"
                  onClick={() => toggleFlag("disable")}
                  className={`px-2 py-0.5 rounded-full text-white text-[10px] font-semibold ${!user.disable ? "bg-[#34c38f]" : "bg-[#f46a6a]"}`}
                >
                  {!user.disable ? "Yes" : "No"}
                </button>
              </div>
              <div>
                Betting:{" "}
                <button
                  type="button"
                  onClick={() => toggleFlag("bettingEnabled")}
                  className={`px-2 py-0.5 rounded-full text-white text-[10px] font-semibold ${user.bettingEnabled !== false ? "bg-[#34c38f]" : "bg-[#f46a6a]"}`}
                >
                  {user.bettingEnabled !== false ? "Yes" : "No"}
                </button>
              </div>
              <div>
                TP:{" "}
                <button
                  type="button"
                  onClick={() => toggleFlag("transferEnabled")}
                  className={`px-2 py-0.5 rounded-full text-white text-[10px] font-semibold ${user.transferEnabled ? "bg-[#34c38f]" : "bg-[#f46a6a]"}`}
                >
                  {user.transferEnabled ? "Yes" : "No"}
                </button>
              </div>
              <div>
                Logout Status:{" "}
                <button
                  type="button"
                  onClick={handleForceLogout}
                  className="px-2 py-0.5 rounded bg-[#34c38f] text-white text-[10px] font-semibold"
                >
                  Logout Now
                </button>
              </div>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[12px] text-[#74788d]">Security Pin</p>
                <h5 className="text-[16px] font-bold text-[#242934]">{user.securityPin || "1234"}</h5>
              </div>
              <button
                type="button"
                onClick={handleChangePin}
                className="bg-[#0a70f2] text-white text-[12px] px-4 py-1.5 rounded hover:bg-[#085ed0]"
              >
                Change
              </button>
            </div>

            <div className="border-t border-gray-100 pt-3">
              <p className="text-[12px] text-[#74788d]">Available Balance</p>
              <h5 className="text-[20px] font-bold text-[#242934] mt-0.5">{wallet?.totalBalance ?? 0}</h5>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => setIsAddMoneyOpen(true)}
                className="bg-[#34c38f] hover:bg-[#2aa879] text-white text-[13px] font-medium py-2 rounded"
              >
                Add Fund
              </button>
              <button
                type="button"
                onClick={() => setIsDeductMoneyOpen(true)}
                className="bg-[#f43f5e] hover:bg-[#dc2c4b] text-white text-[13px] font-medium py-2 rounded"
              >
                Withdraw Fund
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 ref-card p-5">
          <h4 className="text-[15px] font-bold text-[#242934] mb-4">Personal Information</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8 text-[13px]">
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">Full Name :</span><span>{user.name || "N/A"}</span></div>
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">Email :</span><span>{user.email || "N/A"}</span></div>
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">Mobile :</span><span>{user.mobile || "N/A"}</span></div>
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">Password :</span><span>OTP Auth</span></div>
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">District Name :</span><span>{user.address?.district || "N/A"}</span></div>
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">Flat/Plot No. :</span><span>{user.address?.flatNo || "N/A"}</span></div>
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">Address Lane 1 :</span><span>{user.address?.lane1 || "N/A"}</span></div>
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">Address Lane 2 :</span><span>{user.address?.lane2 || "N/A"}</span></div>
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">Area :</span><span>{user.address?.area || "N/A"}</span></div>
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">Pin Code :</span><span>{user.address?.pinCode || "N/A"}</span></div>
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">State Name :</span><span>{user.address?.state || "N/A"}</span></div>
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">Creation Date :</span><span>{user.createdAt ? new Date(user.createdAt).toLocaleString("en-IN") : "N/A"}</span></div>
            <div className="flex justify-between border-b border-gray-100 pb-2"><span className="font-semibold">Last Seen :</span><span>{user.lastLogin ? new Date(user.lastLogin).toLocaleString("en-IN") : "N/A"}</span></div>
          </div>
        </div>
      </div>

      {/* Payment Information */}
      <div className="ref-card p-5">
        <h4 className="text-[15px] font-bold text-[#242934] mb-4">Payment Information</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[13px]">
          <div className="flex justify-between"><span className="font-semibold">Bank Name :</span><span>{primaryBank?.bankName || "N/A"}</span></div>
          <div className="flex justify-between"><span className="font-semibold">A/c Holder Name :</span><span>{primaryBank?.accountHolderName || "N/A"}</span></div>
          <div className="flex justify-between"><span className="font-semibold">A/c Number :</span><span>{primaryBank?.accountNumber || "N/A"}</span></div>
          <div className="flex justify-between"><span className="font-semibold">IFSC Code :</span><span>{primaryBank?.ifscCode || "N/A"}</span></div>
          <div className="flex justify-between"><span className="font-semibold">PhonePe No. :</span><span>{user.upiDetails?.phonePe || primaryBank?.mobileNumber || "N/A"}</span></div>
          <div className="flex justify-between"><span className="font-semibold">Google Pay No. :</span><span>{user.upiDetails?.googlePay || primaryBank?.upiId || "N/A"}</span></div>
        </div>
      </div>

      {/* User Payment & Activity Summary */}
      <div className="ref-card p-5">
        <h4 className="text-[15px] font-bold text-[#242934] mb-4">User Payment &amp; Activity Summary</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[13px]">
          <div className="flex justify-between"><span className="font-semibold">Total Deposit :</span><span>₹ {summary.totalDeposit.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="font-semibold">Total Withdrawal :</span><span>₹ {summary.totalWithdrawal.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="font-semibold">Total Bet :</span><span>₹ {summary.totalBet.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="font-semibold">Total Win :</span><span>₹ {summary.totalWin.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="font-semibold">Today Deposit :</span><span>₹ {summary.todayDeposit.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="font-semibold">Today Withdrawal :</span><span>₹ {summary.todayWithdrawal.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="font-semibold">Today Bet :</span><span>₹ {summary.todayBet.toFixed(2)}</span></div>
          <div className="flex justify-between"><span className="font-semibold">Today Win :</span><span>₹ {summary.todayWin.toFixed(2)}</span></div>
        </div>
      </div>

      <AdminDataTable title="Withdraw Fund Request List" data={withdrawRequests} columns={withdrawColumns} />
      <AdminDataTable title="Bid History" data={bets} columns={bidColumns} />

      {/* Wallet Transaction History with All / Credit / Debit Tabs */}
      <div className="ref-card p-5 space-y-4">
        <h4 className="text-[15px] font-bold text-[#242934]">Wallet Transaction History</h4>
        <div className="grid grid-cols-3 border-b border-gray-200 text-center text-[13px] font-medium">
          {(["all", "credit", "debit"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setTxnTab(tab)}
              className={`py-2.5 capitalize border-b-2 transition-colors ${
                txnTab === tab ? "border-[#0a70f2] text-[#0a70f2]" : "border-transparent text-[#495057]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <AdminDataTable data={filteredTxns} columns={txnColumns} />
      </div>

      {/* Winning History Report */}
      <div className="ref-card p-5 space-y-4">
        <h4 className="text-[15px] font-bold text-[#242934]">Winning History Report</h4>
        <div className="max-w-xs">
          <label className="block text-[13px] text-[#495057] mb-1">Date</label>
          <input
            type="date"
            value={winDate}
            onChange={(e) => setWinDate(e.target.value)}
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
          />
        </div>
        <div className="overflow-x-auto border border-[#eff2f7] rounded">
          <table className="w-full ref-table text-left">
            <thead>
              <tr>
                <th>Amount(₹)</th>
                <th>Game Name</th>
                <th>Tx Id</th>
                <th>Tx Date</th>
              </tr>
            </thead>
            <tbody>
              {winningBets.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-gray-500">No winning records for selected date</td>
                </tr>
              ) : (
                winningBets.map((b) => (
                  <tr key={b._id}>
                    <td className="font-semibold text-[#34c38f]">₹{b.winAmount}</td>
                    <td>{b.marketId?.name || b.gameName}</td>
                    <td>{b._id.slice(-7)}</td>
                    <td>{new Date(b.createdAt).toLocaleString("en-IN")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddMoneyModal
        isOpen={isAddMoneyOpen}
        onClose={() => setIsAddMoneyOpen(false)}
        userId={user._id}
        onSuccess={fetchDetails}
      />
      <DeductMoneyModal
        isOpen={isDeductMoneyOpen}
        onClose={() => setIsDeductMoneyOpen(false)}
        userId={user._id}
        currentBalance={wallet?.totalBalance ?? 0}
        onSuccess={fetchDetails}
      />
    </div>
  );
}
