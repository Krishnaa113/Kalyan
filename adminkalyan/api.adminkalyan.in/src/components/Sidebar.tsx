"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckCircle2,
  Gamepad2,
  MapPin,
  FileBarChart2,
  Lightbulb,
  Wallet,
  MessageCircle,
  Users,
  Box,
  Calculator,
  Bell,
  MessageSquareText,
  Settings,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface SubItem {
  name: string;
  href: string;
}

interface NavItem {
  name: string;
  href?: string;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  children?: SubItem[];
}

const NAV_ITEMS: NavItem[] = [
  { name: "Dashboards", href: "/dashboard", icon: LayoutDashboard },
  { name: "Declare Result", href: "/declare-result", icon: CheckCircle2 },
  {
    name: "Game Management",
    icon: Gamepad2,
    children: [
      { name: "Game Name", href: "/starline/game-name" },
      { name: "Game Rates", href: "/starline/game-rates" },
      { name: "Bid History", href: "/starline/bid-history" },
      { name: "Declare Result", href: "/starline/declare-result" },
      { name: "Result History", href: "/starline/result-history" },
      { name: "Game Sell report", href: "/starline/sell-report" },
      { name: "Game Winning report", href: "/starline/winning-report" },
      { name: "Game Winning Prediction", href: "/starline/winning-prediction" },
    ],
  },
  {
    name: "Gali Disswar",
    icon: MapPin,
    children: [
      { name: "Game Name", href: "/galidisswar/game-name" },
      { name: "Game Rates", href: "/galidisswar/game-rates" },
      { name: "Bid History", href: "/galidisswar/bid-history" },
      { name: "Declare Result", href: "/galidisswar/declare-result" },
      { name: "Result History", href: "/galidisswar/result-history" },
      { name: "Sell Report", href: "/galidisswar/sell-report" },
      { name: "Winning Report", href: "/galidisswar/winning-report" },
      { name: "Winning Prediction", href: "/galidisswar/winning-prediction" },
    ],
  },
  {
    name: "Report Management",
    icon: FileBarChart2,
    children: [
      { name: "Users Bid History", href: "/reports/bid-history" },
      { name: "Customer Sell Report", href: "/reports/customer-sell-report" },
      { name: "Winning Report", href: "/reports/winning-report" },
      { name: "Transfer Point Report", href: "/reports/transfer-point-report" },
      { name: "Bid Win Report", href: "/reports/bid-win-report" },
      { name: "Withdraw Report", href: "/reports/withdraw-report" },
      { name: "Auto Deposit History", href: "/reports/auto-deposit-history" },
    ],
  },
  { name: "Winning Prediction", href: "/winning-prediction", icon: Lightbulb },
  {
    name: "Wallet Management",
    icon: Wallet,
    children: [
      { name: "Fund Request", href: "/wallet/fund-request" },
      { name: "Withdraw Request", href: "/wallet/withdraw-request" },
      { name: "Amount Added By Admin", href: "/wallet/amount-added-by-admin" },
      { name: "Add Fund (User Wallet)", href: "/wallet/add-fund" },
      { name: "Bid Revert", href: "/wallet/bid-revert" },
      { name: "Autopay Transaction", href: "/wallet/autopay-transaction" },
    ],
  },
  { name: "Live Chat", href: "/chat", icon: MessageCircle },
  { name: "User Management", href: "/users", icon: Users },
  {
    name: "Games Management",
    icon: Box,
    children: [
      { name: "Game Name", href: "/games-management/game-name" },
      { name: "Game Rates", href: "/games-management/game-rates" },
    ],
  },
  {
    name: "Game & Numbers",
    icon: Calculator,
    children: [
      { name: "Single Digit", href: "/numbers/single-digit" },
      { name: "Jodi Digit", href: "/numbers/jodi-digit" },
      { name: "Single Pana", href: "/numbers/single-pana" },
      { name: "Double Pana", href: "/numbers/double-pana" },
      { name: "Tripple Pana", href: "/numbers/triple-pana" },
      { name: "Half Sangam", href: "/numbers/half-sangam" },
      { name: "Full Sangam", href: "/numbers/full-sangam" },
    ],
  },
  {
    name: "Notice Management",
    icon: Bell,
    children: [
      { name: "Notice Management", href: "/notice-management" },
      { name: "Send Notification", href: "/send-notification" },
    ],
  },
  { name: "Users Query", href: "/users-query", icon: MessageSquareText },
  {
    name: "Settings",
    icon: Settings,
    children: [
      { name: "Main Settings", href: "/settings/main-settings" },
      { name: "Contact Settings", href: "/settings/contact-settings" },
      { name: "Clear Data", href: "/settings/clear-data" },
      { name: "Home Text", href: "/settings/home-text" },
      { name: "QR code Images", href: "/settings/qrcode-images" },
      { name: "How To Play", href: "/settings/how-to-play" },
    ],
  },
];

interface SidebarProps {
  isOpen: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({ isOpen, mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const next: Record<string, boolean> = {};
    NAV_ITEMS.forEach((item) => {
      if (item.children?.some((c) => pathname === c.href || pathname.startsWith(c.href + "/"))) {
        next[item.name] = true;
      }
    });
    setOpenMenus((prev) => ({ ...prev, ...next }));
  }, [pathname]);

  const toggleGroup = (name: string) => {
    setOpenMenus((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const renderMenu = (collapsed: boolean) => (
    <ul className="py-2 font-poppins text-[13px] text-[#262626]">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        if (item.children) {
          const isGroupActive = item.children.some(
            (c) => pathname === c.href || pathname.startsWith(c.href + "/")
          );
          const isExpanded = !!openMenus[item.name];

          return (
            <li key={item.name} className="mb-0.5">
              <button
                type="button"
                onClick={() => toggleGroup(item.name)}
                className={`w-full flex items-center justify-between px-5 py-2.5 transition-colors text-left ${
                  isGroupActive || isExpanded
                    ? "bg-[#0a70f2] text-white"
                    : "text-[#262626] hover:bg-gray-100"
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon size={17} className="shrink-0" />
                  {!collapsed && <span className="truncate">{item.name}</span>}
                </span>
                {!collapsed &&
                  (isExpanded ? <ChevronUp size={14} className="shrink-0" /> : <ChevronDown size={14} className="shrink-0" />)}
              </button>

              {!collapsed && isExpanded && (
                <ul className="bg-white py-1">
                  {item.children.map((sub) => {
                    const isSubActive = pathname === sub.href || pathname.startsWith(sub.href + "/");
                    return (
                      <li key={sub.href}>
                        <Link
                          href={sub.href}
                          onClick={onCloseMobile}
                          className={`block pl-12 pr-4 py-2 text-[12.5px] transition-colors ${
                            isSubActive
                              ? "bg-[#0a70f2] text-white font-medium"
                              : "text-[#545a6d] hover:text-[#0a70f2] hover:bg-gray-50"
                          }`}
                        >
                          {sub.name}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        }

        const isActive =
          pathname === item.href ||
          (item.href === "/users" && pathname.startsWith("/users/"));

        return (
          <li key={item.name} className="mb-0.5">
            <Link
              href={item.href!}
              onClick={onCloseMobile}
              className={`flex items-center gap-3 px-5 py-2.5 transition-colors ${
                isActive ? "bg-[#0a70f2] text-white" : "text-[#262626] hover:bg-gray-100"
              }`}
            >
              <Icon size={17} className="shrink-0" />
              {!collapsed && <span className="truncate">{item.name}</span>}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex fixed left-0 top-0 bottom-0 z-40 flex-col bg-white border-r border-gray-200 transition-all duration-300 ${
          isOpen ? "w-[250px]" : "w-[70px]"
        }`}
      >
        {/* Top White Logo Box */}
        <div className="h-[70px] bg-white flex items-center justify-center px-3 shrink-0 border-b border-[#9a16ca]">
          <Link href="/dashboard" className="flex items-center gap-2 overflow-hidden">
            <img src="/logo.svg" alt="KalyanBoss" className="h-11 w-11 shrink-0 object-contain" />
            {isOpen && (
              <span className="text-[17px] font-bold tracking-wide text-[#0a70f2] whitespace-nowrap">
                KALYAN BOSS
              </span>
            )}
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto pt-2 pb-6">{renderMenu(!isOpen)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/50" onClick={onCloseMobile} />
          <aside className="relative z-10 w-[250px] h-full bg-white flex flex-col shadow-xl">
            <div className="h-[70px] bg-white flex items-center justify-center px-3 shrink-0 border-b border-[#9a16ca]">
              <Link href="/dashboard" onClick={onCloseMobile} className="flex items-center gap-2">
                <img src="/logo.svg" alt="KalyanBoss" className="h-11 w-11 object-contain" />
                <span className="text-[17px] font-bold tracking-wide text-[#0a70f2]">KALYAN BOSS</span>
              </Link>
            </div>
            <div className="flex-1 overflow-y-auto pt-2 pb-6">{renderMenu(false)}</div>
          </aside>
        </div>
      )}
    </>
  );
}
