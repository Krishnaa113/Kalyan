"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import AdminDataTable, { ColumnDef } from "@/components/AdminDataTable";
import toast from "react-hot-toast";
import { Eye, Copy, X } from "lucide-react";

interface WithdrawReq {
  _id: string;
  userId?: { _id: string; name?: string; mobile?: string } | null;
  amount: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  adminRemark?: string;
  createdAt: string;
  updatedAt?: string;
  bankAccountId?: {
    type?: string;
    accountHolderName?: string;
    bankName?: string;
    ifscCode?: string;
    accountNumber?: string;
    upiId?: string;
    mobileNumber?: string;
  } | null;
}

export default function WithdrawRequestManagementPage() {
  const { token } = useAuth();
  const [rows, setRows] = useState<WithdrawReq[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewItem, setViewItem] = useState<WithdrawReq | null>(null);
  const [remarkTarget, setRemarkTarget] = useState<{ id: string; action: "approve" | "reject" } | null>(null);
  const [remark, setRemark] = useState("");

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  const fetchList = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/withdrawal-requests?limit=200`, { headers: authHeaders });
      const json = await res.json();
      if (json.success) setRows(json.data || []);
    } catch {
      toast.error("Failed to fetch withdraw requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, [token]);

  const submitAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remarkTarget) return;
    try {
      const res = await fetch(
        `${API_BASE_URL}/admin/withdrawal-request/${remarkTarget.action}/${remarkTarget.id}`,
        {
          method: "POST",
          headers: authHeaders,
          body: JSON.stringify({ adminRemark: remark || (remarkTarget.action === "approve" ? "Done" : "Rejected") }),
        }
      );
      const json = await res.json();
      if (json.success) {
        toast.success(json.message);
        setRemarkTarget(null);
        setRemark("");
        fetchList();
      } else {
        toast.error(json.message || "Action failed");
      }
    } catch {
      toast.error("Action failed");
    }
  };

  const copyText = (val: string) => {
    navigator.clipboard?.writeText(val);
    toast.success("Copied");
  };

  const columns: ColumnDef<WithdrawReq>[] = [
    { key: "idx", label: "#", sortable: false, render: (_, i) => i + 1 },
    {
      key: "user",
      label: "User Name",
      sortable: true,
      sortValue: (r) => r.userId?.name || "",
      render: (r) =>
        r.userId ? (
          <Link href={`/users/${r.userId._id}`} className="text-[#0a70f2] hover:underline">
            {r.userId.name || "-"}
          </Link>
        ) : (
          "-"
        ),
    },
    { key: "mobile", label: "Mobile", sortable: false, render: (r) => r.userId?.mobile || "-" },
    { key: "amount", label: "Amount", sortable: true, sortValue: (r) => r.amount, render: (r) => r.amount },
    { key: "reqNo", label: "Request No.", sortable: false, render: (r) => r._id.slice(-7) },
    {
      key: "date",
      label: "Date",
      sortable: true,
      sortValue: (r) => r.createdAt,
      render: (r) => new Date(r.createdAt).toLocaleString("en-IN"),
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
      sortValue: (r) => r.status,
      render: (r) => (
        <span
          className={`px-2 py-0.5 rounded text-[11px] font-semibold text-white ${
            r.status === "APPROVED" ? "bg-[#34c38f]" : r.status === "REJECTED" ? "bg-[#f46a6a]" : "bg-[#f1b44c]"
          }`}
        >
          {r.status === "APPROVED" ? "Accepted" : r.status === "REJECTED" ? "Rejected" : "Pending"}
        </span>
      ),
    },
    {
      key: "view",
      label: "View",
      sortable: false,
      render: (r) => (
        <button type="button" onClick={() => setViewItem(r)} className="text-[#0a70f2] hover:text-[#085ed0]">
          <Eye size={16} />
        </button>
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
            disabled={r.status !== "PENDING"}
            onClick={() => setRemarkTarget({ id: r._id, action: "approve" })}
            className="btn-xs bg-[#34c38f] text-white disabled:opacity-40"
          >
            Approve
          </button>
          <button
            type="button"
            disabled={r.status !== "PENDING"}
            onClick={() => setRemarkTarget({ id: r._id, action: "reject" })}
            className="btn-xs bg-[#f46a6a] text-white disabled:opacity-40"
          >
            Reject
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AdminDataTable title="Withdraw Request List" data={rows} columns={columns} loading={loading} />

      {/* Withdraw Request Detail Modal matching steps/345 */}
      {viewItem && (
        <div className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded shadow-xl max-w-xl w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 bg-[#2a3042] text-white">
              <h5 className="font-semibold text-[15px]">Withdraw Request Detail</h5>
              <button type="button" onClick={() => setViewItem(null)}>
                <X size={18} />
              </button>
            </div>
            <div className="p-5">
              <table className="w-full text-[13px] border border-gray-200">
                <thead className="bg-[#0878dc] text-white">
                  <tr>
                    <th className="p-2 text-left">Name</th>
                    <th className="p-2 text-left">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="p-2.5 font-medium">User Name</td>
                    <td className="p-2.5 text-[#0a70f2]">{viewItem.userId?.name || "-"}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium">Request Amount</td>
                    <td className="p-2.5 flex items-center gap-2">
                      <span>{viewItem.amount}</span>
                      <button type="button" onClick={() => copyText(String(viewItem.amount))} className="text-[#0a70f2]">
                        <Copy size={14} />
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium">Request Number</td>
                    <td className="p-2.5">{viewItem._id.slice(-7)}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium">Payment Method</td>
                    <td className="p-2.5">{viewItem.bankAccountId?.type || "Bank/UPI"}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium">Account / UPI</td>
                    <td className="p-2.5 flex items-center gap-2">
                      <span>
                        {viewItem.bankAccountId?.upiId ||
                          viewItem.bankAccountId?.mobileNumber ||
                          viewItem.bankAccountId?.accountNumber ||
                          "N/A"}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          copyText(
                            viewItem.bankAccountId?.upiId ||
                              viewItem.bankAccountId?.mobileNumber ||
                              viewItem.bankAccountId?.accountNumber ||
                              ""
                          )
                        }
                        className="text-[#0a70f2]"
                      >
                        <Copy size={14} />
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium">Request Date</td>
                    <td className="p-2.5">{new Date(viewItem.createdAt).toLocaleString("en-IN")}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium">Remark</td>
                    <td className="p-2.5">{viewItem.adminRemark || "N/A"}</td>
                  </tr>
                  <tr>
                    <td className="p-2.5 font-medium">Mobile Number</td>
                    <td className="p-2.5">{viewItem.userId?.mobile || "-"}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Approve / Reject Remark Modal */}
      {remarkTarget && (
        <div className="fixed inset-0 z-[1050] flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded shadow-xl max-w-md w-full p-6">
            <h5 className="text-[15px] font-bold text-[#242934] mb-3 capitalize">
              {remarkTarget.action} Withdrawal Request
            </h5>
            <form onSubmit={submitAction} className="space-y-4">
              <div>
                <label className="block text-[13px] text-[#495057] mb-1">Remark</label>
                <input
                  type="text"
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  placeholder="Enter remark..."
                  className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRemarkTarget(null)}
                  className="px-4 py-2 rounded bg-gray-200 text-[#495057] text-[13px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`px-4 py-2 rounded text-white text-[13px] ${
                    remarkTarget.action === "approve" ? "bg-[#34c38f]" : "bg-[#f46a6a]"
                  }`}
                >
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
