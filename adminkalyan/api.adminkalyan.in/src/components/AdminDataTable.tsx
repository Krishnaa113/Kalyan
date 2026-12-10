"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpDown } from "lucide-react";

export interface ColumnDef<T> {
  key: string;
  label: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  render: (row: T, index: number) => React.ReactNode;
  className?: string;
}

interface AdminDataTableProps<T> {
  title?: string;
  headerRight?: React.ReactNode;
  data: T[];
  columns: ColumnDef<T>[];
  loading?: boolean;
  emptyMessage?: string;
  searchPlaceholder?: string;
  getSearchText?: (row: T) => string;
  initialPageSize?: number;
  serverTotal?: number;
  serverPage?: number;
  onServerPageChange?: (page: number) => void;
}

export default function AdminDataTable<T>({
  title,
  headerRight,
  data,
  columns,
  loading = false,
  emptyMessage = "No data available in table",
  getSearchText,
  initialPageSize = 10,
  serverTotal,
  serverPage,
  onServerPageChange,
}: AdminDataTableProps<T>) {
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [search, setSearch] = useState("");
  const [localPage, setLocalPage] = useState(1);
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const isServerPaginated = typeof serverTotal === "number" && typeof onServerPageChange === "function";
  const currentPage = isServerPaginated ? serverPage || 1 : localPage;

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = [...data];
    if (q) {
      list = list.filter((row) => {
        if (getSearchText) {
          return getSearchText(row).toLowerCase().includes(q);
        }
        return JSON.stringify(row).toLowerCase().includes(q);
      });
    }
    if (sortKey) {
      const col = columns.find((c) => c.key === sortKey);
      if (col?.sortValue) {
        const getter = col.sortValue;
        list.sort((a, b) => {
          const va = getter(a);
          const vb = getter(b);
          if (typeof va === "number" && typeof vb === "number") {
            return sortDir === "asc" ? va - vb : vb - va;
          }
          return sortDir === "asc"
            ? String(va).localeCompare(String(vb))
            : String(vb).localeCompare(String(va));
        });
      }
    }
    return list;
  }, [data, search, getSearchText, sortKey, sortDir, columns]);

  const totalEntries = isServerPaginated ? serverTotal : filteredData.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const visibleRows = useMemo(() => {
    if (isServerPaginated) return filteredData;
    const start = (safePage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, isServerPaginated, safePage, pageSize]);

  const handleSort = (col: ColumnDef<T>) => {
    if (!col.sortable || !col.sortValue) return;
    if (sortKey === col.key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(col.key);
      setSortDir("asc");
    }
  };

  const changePage = (p: number) => {
    if (p < 1 || p > totalPages) return;
    if (isServerPaginated && onServerPageChange) {
      onServerPageChange(p);
    } else {
      setLocalPage(p);
    }
  };

  const pageNumbers = useMemo(() => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (safePage > 3) pages.push("...");
      const start = Math.max(2, safePage - 1);
      const end = Math.min(totalPages - 1, safePage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (safePage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  }, [totalPages, safePage]);

  const startIndex = totalEntries === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, totalEntries);

  return (
    <div className="ref-card p-5">
      {(title || headerRight) && (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          {title ? <h4 className="text-[15px] font-bold text-[#242934]">{title}</h4> : <div />}
          {headerRight}
        </div>
      )}

      {/* Top Controls: Show entries + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 text-[13px] text-[#495057]">
        <div className="flex items-center gap-2">
          <span>Show</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setLocalPage(1);
            }}
            className="border border-[#ced4da] rounded px-2 py-1 bg-white text-[#495057] outline-none focus:border-[#0a70f2]"
          >
            {[10, 25, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <span>entries</span>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-[#495057]">Search:</label>
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setLocalPage(1);
            }}
            className="border border-[#ced4da] rounded px-3 py-1.5 text-[13px] bg-white text-[#242934] outline-none focus:border-[#0a70f2] w-48 sm:w-56"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-[#eff2f7] rounded">
        <table className="w-full border-collapse ref-table text-left">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col)}
                  className={`${col.sortable && col.sortValue ? "cursor-pointer select-none" : ""} ${col.className || ""}`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span>{col.label}</span>
                    {col.sortable !== false && <ArrowUpDown className="w-3 h-3 opacity-60 shrink-0" />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="py-10 text-center text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : visibleRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-8 text-center text-gray-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              visibleRows.map((row, idx) => (
                <tr key={idx}>
                  {columns.map((col) => (
                    <td key={col.key} className={col.className || ""}>
                      {col.render(row, (safePage - 1) * pageSize + idx)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Bottom Bar: Showing X to Y of Z entries + Pagination */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 text-[13px] text-[#495057]">
        <div>
          Showing {startIndex.toLocaleString()} to {endIndex.toLocaleString()} of {totalEntries.toLocaleString()} entries
        </div>

        <div className="inline-flex items-center border border-[#dee2e6] rounded overflow-hidden bg-white">
          <button
            type="button"
            onClick={() => changePage(safePage - 1)}
            disabled={safePage <= 1}
            className="px-3 py-1.5 text-[13px] border-r border-[#dee2e6] hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          {pageNumbers.map((p, idx) =>
            p === "..." ? (
              <span key={`e-${idx}`} className="px-3 py-1.5 border-r border-[#dee2e6] text-gray-400">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => changePage(p)}
                className={`px-3 py-1.5 text-[13px] border-r border-[#dee2e6] transition-colors ${
                  p === safePage ? "bg-[#0878dc] text-white font-semibold" : "hover:bg-gray-100 text-[#0878dc]"
                }`}
              >
                {p}
              </button>
            )
          )}
          <button
            type="button"
            onClick={() => changePage(safePage + 1)}
            disabled={safePage >= totalPages}
            className="px-3 py-1.5 text-[13px] hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
