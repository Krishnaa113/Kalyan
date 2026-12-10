"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";

interface QueryRow {
  _id: string;
  userName: string;
  mobile: string;
  email: string;
  query: string;
  createdAt: string;
}

export default function UsersQueryPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState<QueryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    fetch(`${API_BASE_URL}/admin/queries`, {
      headers: { Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setRows(json.data || []);
      })
      .catch(() => toast.error("Failed to fetch user queries"))
      .finally(() => setLoading(false));
  }, [token]);

  const columns: ColumnDef<QueryRow>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    { key: "name", label: "User Name", sortable: true, sortValue: (r) => r.userName, render: (r) => r.userName },
    { key: "mobile", label: "Mobile", sortable: false, render: (r) => r.mobile || "-" },
    { key: "email", label: "Email", sortable: false, render: (r) => r.email || "-" },
    { key: "query", label: "Query", sortable: false, render: (r) => r.query },
    {
      key: "date",
      label: "Date",
      sortable: true,
      sortValue: (r) => r.createdAt,
      render: (r) => new Date(r.createdAt).toLocaleString("en-IN"),
    },
  ];

  return <AdminDataTable title="Users Query List" data={rows} columns={columns} loading={loading} />;
}
