"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";
import { Eye } from "lucide-react";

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

export default function UnapprovedUsersPage() {
  const { token } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    fetch(`${API_BASE_URL}/admin/users-unapproved`, { headers: authHeaders })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setUsers(json.data || []);
      })
      .catch(() => toast.error("Failed to fetch un-approved users"))
      .finally(() => setLoading(false));
  }, [token]);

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
      }
    } catch {
      toast.error("Update failed");
    }
  };

  const columns: ColumnDef<UserRow>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    { key: "name", label: "User Name", sortable: true, sortValue: (r) => r.name || "", render: (r) => r.name || "-" },
    { key: "mobile", label: "Mobile", sortable: true, sortValue: (r) => r.mobile || "", render: (r) => r.mobile || "-" },
    { key: "email", label: "email", sortable: false, render: (r) => r.email || "temp@gmail.com" },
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
      sortable: false,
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
      sortable: false,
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
      sortable: false,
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
      key: "action",
      label: "Action",
      sortable: false,
      render: (r) => (
        <Link href={`/users/${r._id}`} className="text-[#0a70f2]">
          <Eye size={16} />
        </Link>
      ),
    },
  ];

  return <AdminDataTable title="Un-Approved Users List" data={users} columns={columns} loading={loading} />;
}
