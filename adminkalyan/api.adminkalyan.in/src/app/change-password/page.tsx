"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import toast from "react-hot-toast";

export default function ChangePasswordPage() {
  const { token } = useAuth();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return toast.error("New Password and Confirm Password do not match");
    }
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
        },
        body: JSON.stringify({ oldPassword, newPassword }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message || "Password updated");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(json.message || "Failed to update password");
      }
    } catch {
      toast.error("Error updating password");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ref-card p-6 max-w-xl">
      <h4 className="text-[16px] font-bold text-[#242934] mb-5">Change Password</h4>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Old Password</label>
          <input
            type="password"
            required
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            placeholder="Enter Old Password"
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#495057] mb-1.5">New Password</label>
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter New Password"
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
          />
        </div>
        <div>
          <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Confirm Password</label>
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Enter Confirm Password"
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-6 py-2 rounded transition-colors cursor-pointer disabled:opacity-60"
        >
          {saving ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
