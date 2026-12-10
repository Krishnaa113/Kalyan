"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import toast from "react-hot-toast";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false });

export default function HowToPlayPage() {
  const { token } = useAuth();
  const [content, setContent] = useState("");
  const [videoLink, setVideoLink] = useState("");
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
        const h = json?.data?.howToPlay;
        if (h) {
          setContent(h.content || "");
          setVideoLink(h.videoLink || "");
        }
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
        body: JSON.stringify({ howToPlay: { content, videoLink } }),
      });
      const json = await res.json();
      if (json.success) toast.success("How To Play updated");
      else toast.error(json.message || "Update failed");
    } catch {
      toast.error("Error updating How To Play");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="ref-card p-6 max-w-4xl">
      <h4 className="text-[16px] font-bold text-[#242934] mb-4">How To Play</h4>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[13px] font-medium text-[#495057] mb-1.5">How To Play Content</label>
          <div className="bg-white">
            <ReactQuill theme="snow" value={content} onChange={setContent} className="h-64 mb-12" />
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#495057] mb-1.5">Video Link</label>
          <input
            type="text"
            value={videoLink}
            onChange={(e) => setVideoLink(e.target.value)}
            placeholder="Enter Video Link"
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] font-medium px-6 py-2 rounded"
        >
          {saving ? "Saving..." : "Submit"}
        </button>
      </form>
    </div>
  );
}
