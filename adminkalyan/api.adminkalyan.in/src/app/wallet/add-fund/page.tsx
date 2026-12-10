"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import toast from "react-hot-toast";

interface UserOption {
  _id: string;
  name?: string;
  mobile?: string;
  balance?: number;
}

export default function AddFundUserWalletPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<UserOption[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE_URL}/AllUsers?limit=500`, { headers: authHeaders })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setUsers(json.data || []);
      })
      .catch(() => {});
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !amount || Number(amount) <= 0) {
      return toast.error("Please select user and enter a valid amount");
    }
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/wallet/add-money/${selectedUserId}`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ amount: Number(amount), adminRemark: "Amount Added By Admin" }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message || "Balance added successfully");
        setAmount("");
      } else {
        toast.error(json.message || "Failed to add balance");
      }
    } catch {
      toast.error("Error adding balance");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ref-card p-6 max-w-2xl">
      <h4 className="text-[16px] font-bold text-[#242934] mb-5">Add Balance In User Wallet</h4>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[13px] font-medium text-[#495057] mb-1.5">User List</label>
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
          >
            <option value="">Select User</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name || "User"} ({u.mobile || "N/A"}) — ₹{u.balance ?? 0}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Amount</label>
          <input
            type="number"
            min="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter Amount"
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-6 py-2 rounded transition-colors cursor-pointer disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit"}
        </button>
      </form>
    </div>
  );
}
