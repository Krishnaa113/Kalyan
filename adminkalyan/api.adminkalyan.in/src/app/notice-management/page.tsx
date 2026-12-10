"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import RightDrawerModal from "@/components/RightDrawerModal";
import toast from "react-hot-toast";

interface NoticeItem {
  _id: string;
  title: string;
  content: string;
  noticeDate: string;
  isActive: boolean;
}

export default function NoticeManagementPage() {
  const { token } = useAuth();
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<NoticeItem | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [noticeDate, setNoticeDate] = useState(new Date().toISOString().split("T")[0]);
  const [saving, setSaving] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  const fetchNotices = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/notices`, { headers: authHeaders });
      const json = await res.json();
      if (json.success) setNotices(json.data || []);
    } catch {
      toast.error("Failed to fetch notices");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, [token]);

  const openAdd = () => {
    setEditItem(null);
    setTitle("");
    setContent("");
    setNoticeDate(new Date().toISOString().split("T")[0]);
    setModalOpen(true);
  };

  const openEdit = (n: NoticeItem) => {
    setEditItem(n);
    setTitle(n.title);
    setContent(n.content);
    setNoticeDate(n.noticeDate ? new Date(n.noticeDate).toISOString().split("T")[0] : new Date().toISOString().split("T")[0]);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return toast.error("Notice title is required");
    setSaving(true);
    try {
      const url = editItem ? `${API_BASE_URL}/admin/notices/${editItem._id}` : `${API_BASE_URL}/admin/notices`;
      const method = editItem ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify({ title, content, noticeDate }),
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message);
        setModalOpen(false);
        fetchNotices();
      } else {
        toast.error(json.message || "Failed");
      }
    } catch {
      toast.error("Error saving notice");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (n: NoticeItem) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/notices/toggle/${n._id}`, {
        method: "PATCH",
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message);
        fetchNotices();
      }
    } catch {
      toast.error("Failed to toggle notice");
    }
  };

  const columns: ColumnDef<NoticeItem>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    { key: "title", label: "Notice Title", sortable: true, sortValue: (r) => r.title, render: (r) => r.title },
    { key: "content", label: "Content", sortable: false, render: (r) => r.content || "" },
    {
      key: "date",
      label: "Notice Date",
      sortable: true,
      sortValue: (r) => r.noticeDate,
      render: (r) =>
        r.noticeDate ? new Date(r.noticeDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-",
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      sortValue: (r) => (r.isActive ? 1 : 0),
      render: (r) => (
        <span className={`px-2.5 py-0.5 rounded text-[11px] font-semibold text-white ${r.isActive ? "bg-[#34c38f]" : "bg-[#f43f5e]"}`}>
          {r.isActive ? "Active" : "Inactive"}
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
            onClick={() => openEdit(r)}
            className="btn-xs border border-[#9a86ea] text-[#6d5ce6] hover:bg-indigo-50"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={() => handleToggle(r)}
            className={`btn-xs border ${
              r.isActive ? "border-[#34c38f] text-[#34c38f] hover:bg-green-50" : "border-[#f59898] text-[#f46a6a] hover:bg-red-50"
            }`}
          >
            {r.isActive ? "Inactivate" : "Activate"}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminDataTable
        title="Notice Managment"
        headerRight={
          <button
            type="button"
            onClick={openAdd}
            className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-4 py-2 rounded"
          >
            Add Notice
          </button>
        }
        data={notices}
        columns={columns}
        loading={loading}
      />

      <RightDrawerModal open={modalOpen} title={editItem ? "Update Notice" : "Add Notice"} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-[13px] font-medium text-[#495057] mb-1">Notice Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter Notice Title"
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#495057] mb-1">Content</label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter Notice Content"
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-medium text-[#495057] mb-1">Notice Date</label>
            <input
              type="date"
              value={noticeDate}
              onChange={(e) => setNoticeDate(e.target.value)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-5 py-2 rounded"
          >
            {saving ? "Saving..." : "Submit"}
          </button>
        </form>
      </RightDrawerModal>
    </div>
  );
}
