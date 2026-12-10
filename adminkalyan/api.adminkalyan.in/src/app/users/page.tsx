"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";
import { Eye, Phone, MessageCircle } from "lucide-react";

interface UserRow {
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

export default function UsersManagementPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  const fetchUsers = async (p = page) => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/AllUsers?page=${p}&limit=100`, { headers: authHeaders });
      const json = await res.json();
      if (json.success) {
        setUsers(json.data || []);
        setTotalUsers(json.totalUsers || (json.data || []).length);
      }
    } catch {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(page);
  }, [token, page]);

  const toggleFlag = async (u: UserRow, field: "bettingEnabled" | "transferEnabled" | "disable") => {
    const nextVal = field === "disable" ? !u.disable : !u[field];
    try {
      const res = await fetch(`${API_BASE_URL}/users/update/${u._id}`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ [field]: nextVal }),
      });
      const json = await res.json();
      if (json.success) {
        setUsers((prev) => prev.map((x) => (x._id === u._id ? { ...x, [field]: nextVal } : x)));
        toast.success("Updated");
      } else {
        toast.error(json.message || "Update failed");
      }
    } catch {
      toast.error("Update failed");
    }
  };

  const columns: ColumnDef<UserRow>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    {
      key: "name",
      label: "User Name",
      sortable: true,
      sortValue: (r) => r.name || "",
      render: (r) => (
        <Link href={`/users/${r._id}`} className="text-[#0a70f2] hover:underline font-medium">
          {r.name || "User"}
        </Link>
      ),
    },
    {
      key: "mobile",
      label: "Mobile",
      sortable: true,
      sortValue: (r) => r.mobile || "",
      render: (r) => (
        <div className="flex items-center gap-2">
          <span>{r.mobile || "-"}</span>
          {r.mobile && (
            <>
              <a
                href={`https://wa.me/91${r.mobile}`}
                target="_blank"
                rel="noreferrer"
                className="text-[#25D366] hover:opacity-80"
                title="Chat on WhatsApp"
              >
                <MessageCircle size={14} />
              </a>
              <a href={`tel:+91${r.mobile}`} className="text-[#0a70f2] hover:opacity-80" title="Call Now">
                <Phone size={14} />
              </a>
            </>
          )}
        </div>
      ),
    },
    { key: "email", label: "email", sortable: true, sortValue: (r) => r.email || "", render: (r) => r.email || "temp@gmail.com" },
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
          onClick={() => toggleFlag(r, "bettingEnabled")}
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
          onClick={() => toggleFlag(r, "transferEnabled")}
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
          onClick={() => toggleFlag(r, "disable")}
          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
            !r.disable ? "bg-blue-50 text-[#0a70f2]" : "bg-red-50 text-[#f46a6a]"
          }`}
        >
          {!r.disable ? "Yes" : "No"}
        </button>
      ),
    },
    {
      key: "view",
      label: "View",
      sortable: false,
      render: (r) => (
        <Link href={`/users/${r._id}`} className="text-[#0a70f2] hover:text-[#085ed0]">
          <Eye size={16} />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h4 className="text-[16px] font-bold text-[#242934] uppercase">USER LIST</h4>
        <div className="text-[13px] text-[#74788d]">
          <span>Dashboards</span> <span className="mx-1">/</span> <span className="text-[#495057]">User List</span>
        </div>
      </div>

      <AdminDataTable
        headerRight={
          <Link
            href="/users/unapproved"
            className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-4 py-2 rounded"
          >
            Un-approved Users List
          </Link>
        }
        data={users}
        columns={columns}
        loading={loading}
        initialPageSize={10}
        getSearchText={(u) => `${u.name || ""} ${u.mobile || ""} ${u.email || ""}`}
      />
    </div>
  );
}
