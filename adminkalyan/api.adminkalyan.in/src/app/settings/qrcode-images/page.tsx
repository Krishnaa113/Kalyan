"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import { resolveImageUrl } from "@/utils/imageUtils";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import RightDrawerModal from "@/components/RightDrawerModal";
import toast from "react-hot-toast";

interface QrItem {
  _id: string;
  image?: string;
  disable: boolean;
  createdAt: string;
}

export default function QrCodeImagesManagementPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState<QrItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const authHeaders = {
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  const fetchRows = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/banners?type=QR_CODE`, { headers: authHeaders });
      const json = await res.json();
      if (json.success) setRows(json.data || []);
    } catch {
      toast.error("Failed to fetch QR images");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRows();
  }, [token]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) return toast.error("Please select a QR image");
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", "QR Code");
      fd.append("type", "QR_CODE");
      fd.append("image", imageFile);

      const res = await fetch(`${API_BASE_URL}/admin/banners/add`, {
        method: "POST",
        headers: authHeaders,
        body: fd,
      });
      const json = await res.json();
      if (json.success) {
        toast.success("QR image added");
        setModalOpen(false);
        setImageFile(null);
        fetchRows();
      } else {
        toast.error(json.message || "Failed");
      }
    } catch {
      toast.error("Upload failed");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/banners/toggle/${id}`, {
        method: "PATCH",
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) {
        toast.success(json.message);
        fetchRows();
      }
    } catch {
      toast.error("Toggle failed");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this QR image?")) return;
    try {
      const res = await fetch(`${API_BASE_URL}/admin/banners/${id}`, {
        method: "DELETE",
        headers: authHeaders,
      });
      const json = await res.json();
      if (json.success) {
        toast.success("Deleted");
        fetchRows();
      }
    } catch {
      toast.error("Delete failed");
    }
  };

  const columns: ColumnDef<QrItem>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    {
      key: "img",
      label: "QR Image",
      sortable: false,
      render: (r) =>
        r.image ? (
          <img src={resolveImageUrl(r.image)} alt="QR" className="h-14 w-14 object-contain rounded border p-0.5" />
        ) : (
          "-"
        ),
    },
    {
      key: "date",
      label: "Creation Date",
      sortable: true,
      sortValue: (r) => r.createdAt,
      render: (r) => new Date(r.createdAt).toLocaleString("en-IN"),
    },
    {
      key: "status",
      label: "Status",
      sortable: false,
      render: (r) => (
        <span className={`px-2.5 py-0.5 rounded text-[11px] font-semibold text-white ${!r.disable ? "bg-[#34c38f]" : "bg-[#f43f5e]"}`}>
          {!r.disable ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      key: "action",
      label: "Action",
      sortable: false,
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => handleDelete(r._id)} className="btn-xs bg-[#f43f5e] text-white">
            Delete
          </button>
          <button
            type="button"
            onClick={() => handleToggle(r._id)}
            className={`btn-xs text-white ${!r.disable ? "bg-[#34c38f]" : "bg-[#f43f5e]"}`}
          >
            {!r.disable ? "Inactivate" : "Activate"}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminDataTable
        title="QR Image Management"
        headerRight={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-4 py-2 rounded"
          >
            Add QR Image
          </button>
        }
        data={rows}
        columns={columns}
        loading={loading}
      />

      <RightDrawerModal open={modalOpen} title="Add QR Image" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-[13px] text-[#495057] mb-1">QR Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
            />
          </div>
          <button type="submit" disabled={saving} className="bg-[#0a70f2] text-white text-[13px] px-5 py-2 rounded">
            {saving ? "Uploading..." : "Submit"}
          </button>
        </form>
      </RightDrawerModal>
    </div>
  );
}
