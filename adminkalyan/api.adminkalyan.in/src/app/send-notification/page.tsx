"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import toast from "react-hot-toast";

interface UserOpt {
  _id: string;
  name?: string;
  mobile?: string;
}

export default function SendNotificationPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<UserOpt[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("ALL");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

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
    if (!title.trim() || !message.trim()) return toast.error("Please fill all fields");
    setSending(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/notifications/send`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({
          userId: selectedUserId,
          title: title.trim(),
          message: message.trim(),
        }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message || "Notification sent");
        setTitle("");
        setMessage("");
      } else {
        toast.error(json.message || "Failed to send");
      }
    } catch {
      toast.error("Error sending notification");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="ref-card p-6 max-w-4xl">
      <h4 className="text-[16px] font-bold text-[#242934] mb-5">Send Notification</h4>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[13px] font-medium text-[#495057] mb-1.5">User List</label>
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] bg-white outline-none focus:border-[#0a70f2]"
          >
            <option value="ALL">Select Users (All Users)</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name || "User"} ({u.mobile || "-"})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Notice Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter Title"
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Notification Content</label>
          <textarea
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px] outline-none focus:border-[#0a70f2]"
          />
        </div>

        <button
          type="submit"
          disabled={sending}
          className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-6 py-2 rounded transition-colors cursor-pointer disabled:opacity-60"
        >
          {sending ? "Sending..." : "Submit"}
        </button>
      </form>
    </div>
  );
}
