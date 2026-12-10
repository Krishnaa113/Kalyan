"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import toast from "react-hot-toast";
import { Bell, Paperclip, Mic, Send, Trash2, X, MessageSquare } from "lucide-react";

interface ChatUser {
  _id: string;
  user: { name?: string; mobile?: string };
  lastMessage: string;
  lastActive: string;
  unreadCount?: number;
}

interface ChatMessage {
  _id: string;
  sender: "USER" | "ADMIN";
  message: string;
  createdAt: string;
}

export default function LiveChatPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<ChatUser | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  const fetchChatUsers = async () => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/chat/users`, { headers: authHeaders });
      const json = await res.json();
      if (json.success) setUsers(json.data || []);
    } catch {
      toast.error("Failed to fetch chats");
    }
  };

  const fetchMessages = async (uid: string) => {
    if (!token) return;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/chat/history/${uid}`, { headers: authHeaders });
      const json = await res.json();
      if (json.success) setMessages(json.data || []);
    } catch {
      toast.error("Failed to fetch conversation");
    }
  };

  useEffect(() => {
    fetchChatUsers();
    if (!token) return;
    const timer = setInterval(() => {
      fetchChatUsers();
    }, 5000);
    return () => clearInterval(timer);
  }, [token]);

  useEffect(() => {
    if (!selectedUser) return;
    fetchMessages(selectedUser._id);
    const timer = setInterval(() => {
      fetchMessages(selectedUser._id);
    }, 5000);
    return () => clearInterval(timer);
  }, [selectedUser?._id, token]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser || !text.trim()) return;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/chat/send`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ userId: selectedUser._id, message: text.trim() }),
      });
      const json = await res.json();
      if (json.success) {
        setMessages((prev) => [...prev, json.data]);
        setText("");
      }
    } catch {
      toast.error("Failed to send message");
    }
  };

  const visibleUsers = unreadOnly ? users.filter((u) => (u.unreadCount || 0) > 0) : users;

  return (
    <div className="bg-white rounded border border-gray-200 shadow-sm h-[calc(100vh-118px)] flex overflow-hidden">
      {/* Left Pane: Chats List */}
      <aside className="w-80 border-r border-gray-200 flex flex-col shrink-0 bg-white">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h5 className="text-[16px] font-bold text-[#242934]">Chats</h5>
            <p className="text-[12px] text-[#74788d] flex items-center gap-1.5">
              <span>Support inbox</span>
              <span className="h-2 w-2 rounded-full bg-[#34c38f] inline-block" />
              <span>live</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="p-1.5 rounded border border-gray-200 hover:bg-gray-50 text-[#f1b44c]"
              title="Enable notifications"
            >
              <Bell size={16} />
            </button>
            <button
              type="button"
              onClick={() => setUnreadOnly((v) => !v)}
              className={`px-3 py-1 rounded border text-[12px] font-medium ${
                unreadOnly ? "bg-[#0a70f2] text-white border-[#0a70f2]" : "border-gray-200 text-[#495057]"
              }`}
            >
              Unread
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {visibleUsers.length === 0 ? (
            <div className="p-6 text-center text-[13px] text-gray-400">No conversations yet</div>
          ) : (
            visibleUsers.map((u) => {
              const active = selectedUser?._id === u._id;
              const initial = (u.user?.name || "U").slice(0, 1).toUpperCase();
              return (
                <button
                  key={u._id}
                  type="button"
                  onClick={() => setSelectedUser(u)}
                  className={`w-full p-3.5 flex items-start gap-3 text-left transition-colors ${
                    active ? "bg-blue-50" : "hover:bg-gray-50"
                  }`}
                >
                  <div className="relative h-10 w-10 rounded-full bg-[#0a70f2] text-white font-bold flex items-center justify-center shrink-0">
                    {initial}
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#34c38f] border-2 border-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[13px] text-[#242934] truncate">
                        {u.user?.name || "User"}
                      </span>
                      <span className="text-[11px] text-[#74788d] shrink-0">
                        {u.lastActive ? new Date(u.lastActive).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : ""}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#74788d]">{u.user?.mobile || "-"}</p>
                    <p className="text-[12px] text-[#495057] truncate mt-0.5">{u.lastMessage || "No messages yet"}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Pane: Active Conversation */}
      <main className="flex-1 flex flex-col bg-[#f8f9fb] min-w-0">
        <div className="px-5 py-3 bg-white border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[#0a70f2] text-white font-bold flex items-center justify-center">
              {selectedUser ? (selectedUser.user?.name || "U").slice(0, 1).toUpperCase() : "?"}
            </div>
            <div>
              <h6 className="font-semibold text-[14px] text-[#242934]">
                {selectedUser ? selectedUser.user?.name || selectedUser.user?.mobile : "Select customer"}
              </h6>
              {selectedUser?.user?.mobile && (
                <p className="text-[12px] text-[#74788d]">{selectedUser.user.mobile}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!selectedUser}
              onClick={() => setSelectedUser(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-gray-200 text-[12px] text-[#495057] bg-white disabled:opacity-50"
            >
              <X size={14} /> Remove from List
            </button>
            <button
              type="button"
              disabled={!selectedUser}
              onClick={() => setMessages([])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#f46a6a] text-white text-[12px] disabled:opacity-50"
            >
              <Trash2 size={14} /> Clear Chat
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {!selectedUser ? (
            <div className="h-full flex flex-col items-center justify-center text-[#74788d] gap-2">
              <MessageSquare size={32} className="opacity-50" />
              <p className="text-[14px]">No conversation selected</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-[13px] text-gray-400">
              No messages in this conversation yet
            </div>
          ) : (
            messages.map((m) => (
              <div key={m._id} className={`flex ${m.sender === "ADMIN" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-[13px] shadow-xs ${
                    m.sender === "ADMIN" ? "bg-[#0a70f2] text-white" : "bg-white text-[#242934] border border-gray-200"
                  }`}
                >
                  <p>{m.message}</p>
                  <p className={`text-[10px] mt-1 ${m.sender === "ADMIN" ? "text-white/75" : "text-gray-400"}`}>
                    {new Date(m.createdAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSend} className="p-3 bg-white border-t border-gray-200 flex items-center gap-2.5">
          <button
            type="button"
            disabled={!selectedUser}
            className="h-10 w-10 rounded-full border border-gray-200 flex items-center justify-center text-[#495057] disabled:opacity-40"
          >
            <Paperclip size={16} />
          </button>
          <button
            type="button"
            disabled={!selectedUser}
            className="h-10 w-10 rounded-full border border-gray-200 flex items-center justify-center text-[#0a70f2] disabled:opacity-40"
          >
            <Mic size={16} />
          </button>
          <input
            type="text"
            disabled={!selectedUser}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 rounded-full border border-gray-200 px-4 py-2 text-[13px] outline-none focus:border-[#0a70f2] disabled:bg-gray-50"
          />
          <button
            type="submit"
            disabled={!selectedUser || !text.trim()}
            className="h-10 w-10 rounded-full bg-[#0a70f2] text-white flex items-center justify-center disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </form>
      </main>
    </div>
  );
}
