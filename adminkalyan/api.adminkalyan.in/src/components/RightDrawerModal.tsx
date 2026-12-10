"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface RightDrawerModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  widthClass?: string;
}

export default function RightDrawerModal({
  open,
  title,
  onClose,
  children,
  widthClass = "max-w-[560px]",
}: RightDrawerModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1050] flex justify-end bg-black/50">
      <div className="absolute inset-0" onClick={onClose} />
      <div className={`relative z-10 w-full ${widthClass} h-full bg-white shadow-2xl flex flex-col animate-slide-right`}>
        <div className="flex items-center justify-between px-5 py-4 bg-[#2a3042] text-white shrink-0">
          <h5 className="text-[16px] font-semibold text-white">{title}</h5>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-white/90 hover:text-white p-1 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 bg-white">{children}</div>
      </div>
    </div>
  );
}
