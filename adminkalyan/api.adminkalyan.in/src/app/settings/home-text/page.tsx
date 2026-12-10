"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import toast from "react-hot-toast";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

export default function HomeTextPage() {
  const { token } = useAuth();
  const [homeText, setHomeText] = useState("");
  const [saving, setSaving] = useState(false);

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE_URL}/company`, { headers: authHeaders })
      .then((r) => r.json())
      .then((json) => {
        if (json?.data?.homeText) setHomeText(json.data.homeText);
      })
      .catch(() => {});
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/admin/company`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ homeText }),
      });
      const json = await res.json();
      if (json.success) toast.success("Home text updated");
      else toast.error(json.message || "Update failed");
    } catch {
      toast.error("Error updating home text");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ref-card p-6 max-w-4xl">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label className="block text-[14px] font-semibold text-[#242934]">Insert Home Text</label>
        <div className="bg-white">
          <ReactQuill theme="snow" value={homeText} onChange={setHomeText} className="h-64 mb-12" />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-6 py-2 rounded"
        >
          {saving ? "Saving..." : "submit"}
        </button>
      </form>
    </div>
  );
}
