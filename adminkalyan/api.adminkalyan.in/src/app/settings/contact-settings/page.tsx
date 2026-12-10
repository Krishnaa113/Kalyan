"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import toast from "react-hot-toast";

export default function ContactSettingsPage() {
  const { token } = useAuth();
  const [form, setForm] = useState({
    mobile: "",
    telegramMobile: "",
    whatsapp: "",
    landline1: "",
    landline2: "",
    email1: "",
    email2: "",
    facebook: "",
    twitter: "",
    youtube: "",
    googlePlus: "",
    instagram: "",
    latitude: "",
    longitude: "",
    address: "",
  });

  const authHeaders = {
    "Content-Type": "application/json",
    Authorization: token?.startsWith("Bearer") ? token : `Bearer ${token}`,
  };

  useEffect(() => {
    if (!token) return;
    fetch(`${API_BASE_URL}/company`, { headers: authHeaders })
      .then((r) => r.json())
      .then((json) => {
        const d = json?.data;
        if (d?.contact) {
          setForm((prev) => ({
            ...prev,
            ...d.contact,
            mobile: d.contact.mobile || d.phoneNo || "",
            whatsapp: d.contact.whatsapp || d.whatsappNo || "",
            email1: d.contact.email1 || d.email || "",
          }));
        }
      })
      .catch(() => {});
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE_URL}/admin/company`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({
          contact: form,
          phoneNo: form.mobile,
          whatsappNo: form.whatsapp,
          email: form.email1,
        }),
      });
      const json = await res.json();
      if (json.success) toast.success("Contact settings saved");
      else toast.error(json.message || "Failed to save");
    } catch {
      toast.error("Error saving contact settings");
    }
  };

  const fields: { key: keyof typeof form; label: string; placeholder: string; hint?: string }[] = [
    { key: "mobile", label: "Mobile Number", placeholder: "Please Enter Mobile Number", hint: "eg.9876543210" },
    { key: "telegramMobile", label: "Telegram Mobile (Optional)", placeholder: "Please Enter Second Mobile Number" },
    { key: "whatsapp", label: "WhatsApp Number", placeholder: "Please Enter WhatsApp Mobile Number" },
    { key: "landline1", label: "Landline 1 (Optional)", placeholder: "Enter Landline Number", hint: "eg.0141-9999999" },
    { key: "landline2", label: "Landline 2 (Optional)", placeholder: "Enter Second Landline Number" },
    { key: "email1", label: "Email 1", placeholder: "Enter Email" },
    { key: "email2", label: "Email 2 (Optional)", placeholder: "Enter Email" },
    { key: "facebook", label: "Facebook (Optional)", placeholder: "Enter Facebook Link" },
    { key: "twitter", label: "Twitter (Optional)", placeholder: "Enter Twitter Link" },
    { key: "youtube", label: "Youtube (Optional)", placeholder: "Enter Youtube Link" },
    { key: "googlePlus", label: "Google Plus (Optional)", placeholder: "Enter Google Plus Link" },
    { key: "instagram", label: "Instagram (Optional)", placeholder: "Enter Instagram Link" },
    { key: "latitude", label: "Latitude", placeholder: "Enter Latitude" },
    { key: "longitude", label: "Longitude", placeholder: "Enter Longitude" },
  ];

  return (
    <div className="ref-card p-6 max-w-5xl">
      <h5 className="text-[16px] font-bold text-[#242934] mb-5">Contact Settings</h5>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {fields.map((f) => (
            <div key={f.key}>
              <label className="block text-[13px] font-medium text-[#495057] mb-1">
                {f.label} {f.hint && <span className="text-[11px] text-[#74788d]">({f.hint})</span>}
              </label>
              <input
                type="text"
                value={form[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                placeholder={f.placeholder}
                className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="block text-[13px] font-medium text-[#495057] mb-1">Address</label>
          <textarea
            rows={3}
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full border border-[#ced4da] rounded px-3 py-2 text-[13px]"
          />
        </div>

        <button type="submit" className="bg-[#0a70f2] hover:bg-[#085ed0] text-white text-[13px] px-6 py-2 rounded">
          Submit
        </button>
      </form>
    </div>
  );
}
