"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Menu, Maximize2, Minimize2, ChevronDown, User, Wrench, Power } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface HeaderProps {
  onToggleSidebar: () => void;
}

export default function Header({ onToggleSidebar }: HeaderProps) {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-[70px] w-full bg-[#0a70f2] shadow-[0_12px_24px_rgba(18,38,63,0.03)] px-4 sm:px-6 flex items-center justify-between text-white">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-2 rounded hover:bg-white/10 transition-colors text-white"
            aria-label="Toggle Sidebar"
          >
            <Menu size={20} />
          </button>

          <Link href="/dashboard" className="text-[15px] font-semibold text-white/90 hover:text-white">
            Home
          </Link>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleFullscreen}
            className="hidden sm:flex p-2 rounded hover:bg-white/10 transition-colors text-white"
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>

          {/* Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className="flex items-center gap-2 py-1 px-2 rounded hover:bg-white/10 transition-colors"
            >
              <div className="h-9 w-9 rounded-full bg-white text-[#0a70f2] font-bold flex items-center justify-center text-sm shadow">
                {(user?.name || "A").slice(0, 1).toUpperCase()}
              </div>
              <ChevronDown size={16} className="text-white" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded shadow-lg border border-gray-100 py-2 text-[#495057] z-50">
                <div className="px-4 py-2 text-[13px] font-semibold text-[#242934] border-b border-gray-100">
                  Admin Management
                </div>
                <Link
                  href="/change-password"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-[13px] hover:bg-gray-50"
                >
                  <User size={15} />
                  <span>Change Password</span>
                </Link>
                <Link
                  href="/settings/main-settings"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-[13px] hover:bg-gray-50"
                >
                  <Wrench size={15} />
                  <span>Settings</span>
                </Link>
                <div className="my-1 border-t border-gray-100" />
                <button
                  type="button"
                  onClick={() => {
                    setDropdownOpen(false);
                    setLogoutModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-2 text-[13px] text-[#f46a6a] hover:bg-red-50 text-left"
                >
                  <Power size={15} />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Logout Confirmation Modal matching reference */}
      {logoutModalOpen && (
        <div className="fixed inset-0 z-[1100] flex items-start justify-center pt-10 bg-black/50 px-4">
          <div className="bg-white rounded shadow-xl max-w-2xl w-full p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-[14px] text-[#495057]">
                Are you sure you want to logout? If you logout then your session is terminated.
              </p>
              <div className="flex items-center gap-2 shrink-0 justify-end">
                <button
                  type="button"
                  onClick={() => setLogoutModalOpen(false)}
                  className="px-4 py-2 rounded bg-[#50a5f1] text-white text-[13px] font-medium hover:bg-[#3e94e0]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLogoutModalOpen(false);
                    logout();
                  }}
                  className="px-4 py-2 rounded bg-[#0a70f2] text-white text-[13px] font-medium hover:bg-[#085ed0]"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
