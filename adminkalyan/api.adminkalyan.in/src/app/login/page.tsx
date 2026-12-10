"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { API_BASE_URL } from "@/utils/config";
import { Home, Loader2 } from "lucide-react";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: username.trim(), username: username.trim(), password }),
      });

      const data = await res.json();
      if (data.success) {
        login(data.token, data.data);
      } else {
        setError(data.message || "Invalid username or password");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f9f9f9] relative flex items-center justify-center px-4 py-12">
      {/* Top-right Home Icon matching reference */}
      <Link
        href="/"
        className="fixed top-5 right-6 text-[#242934] hover:text-[#0a70f2] transition-colors"
        title="Home"
      >
        <Home size={24} />
      </Link>

      {/* Centered 2-column Login Card matching reference */}
      <div className="w-full max-w-[758px] bg-white rounded-[10px] shadow-[0_0.75rem_1.5rem_rgba(18,38,63,0.05)] p-6 sm:p-10">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8">
          <div className="md:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-4 max-w-[340px]">
              <h4 className="text-[18px] font-semibold text-[#242934] uppercase tracking-wide mb-4">
                LOGIN
              </h4>

              <div>
                <label htmlFor="name" className="block text-[13px] font-medium text-[#495057] mb-1.5">
                  User Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter Username"
                  className="w-full px-4 py-3 text-[14px] border border-[#ced4da] rounded bg-white text-[#242934] placeholder:text-gray-400 outline-none focus:border-[#0a70f2]"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-[13px] font-medium text-[#495057] mb-1.5">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Password"
                  className="w-full px-4 py-3 text-[14px] border border-[#ced4da] rounded bg-white text-[#242934] placeholder:text-gray-400 outline-none focus:border-[#0a70f2]"
                />
              </div>

              {error && (
                <div className="rounded bg-red-50 border border-red-200 px-3 py-2 text-[13px] text-red-600">
                  {error}
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#0a70f2] hover:bg-[#085ed0] text-white font-medium text-[14px] py-2.5 rounded transition-colors flex items-center justify-center disabled:opacity-70 cursor-pointer"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "LOGIN"}
                </button>
              </div>
            </form>
          </div>

          <div className="md:col-span-5 flex items-center justify-center">
            <img
              src="/logo.svg"
              alt="KalyanBoss Logo"
              className="w-44 h-44 object-contain"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
