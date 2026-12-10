"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";

interface ResultRow {
  _id: string;
  marketId?: { _id: string; name?: string; displayGroup?: string } | null;
  date: string;
  createdAt?: string;
  openResult?: { single?: string; digit?: string } | null;
  jodiDigit?: string;
}

export default function ResultHistoryView({ group }: { group: "starline" | "disawar" }) {
  const { token } = useAuth();
  const [rows, setRows] = useState<ResultRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    fetch(`${API_BASE_URL}/results`, {
      headers: { Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((json) => {
        if (json.success) {
          const all: ResultRow[] = json.data || [];
          setRows(all.filter((r) => (r.marketId?.displayGroup || "home") === group));
        }
      })
      .catch(() => toast.error("Failed to fetch result history"))
      .finally(() => setLoading(false));
  }, [token, group]);

  const columns: ColumnDef<ResultRow>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    {
      key: "game",
      label: "Game Name",
      sortable: true,
      sortValue: (r) => r.marketId?.name || "",
      render: (r) => r.marketId?.name || "-",
    },
    { key: "rdate", label: "Result Date", sortable: true, sortValue: (r) => r.date, render: (r) => r.date },
    {
      key: "ddate",
      label: "Declare Date",
      sortable: true,
      sortValue: (r) => r.createdAt || "",
      render: (r) => (r.createdAt ? new Date(r.createdAt).toLocaleString("en-IN") : "-"),
    },
    {
      key: "num",
      label: "Number",
      sortable: false,
      render: (r) =>
        group === "disawar"
          ? r.jodiDigit || "-"
          : r.openResult?.single
          ? `${r.openResult.single}-${r.openResult.digit ?? ""}`
          : "-",
    },
  ];

  return <AdminDataTable title="Game Result History" data={rows} columns={columns} loading={loading} />;
}
