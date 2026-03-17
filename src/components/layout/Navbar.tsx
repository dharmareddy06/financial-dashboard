"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { 
  Search, Bell, User, LayoutDashboard, 
  ArrowUpRight, ArrowDownLeft, Target, Wallet, Menu, X
} from "lucide-react";
import { useSearch } from "@/context/SearchContext";
import NotificationDropdown, { Notification } from "./NotificationDropdown";
import UserProfileDropdown from "./UserProfileDropdown";
import UserAvatar from "./UserAvatar";

const navItems = [
  { icon: LayoutDashboard, label: "Overview", href: "/dashboard" },
  { icon: ArrowDownLeft, label: "Expenses", href: "/dashboard/expenses" },
  { icon: ArrowUpRight, label: "Income", href: "/dashboard/income" },
  { icon: Wallet, label: "Transactions", href: "/dashboard/transactions" },
  { icon: Target, label: "Goals", href: "/dashboard/goals" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { globalSearchTerm, setGlobalSearchTerm } = useSearch();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  
  const [user, setUser] = useState<{ name: string; email: string; avatar?: string } | null>(null);
  // ... (keep notification state)
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      title: "New Transaction",
      message: "You have a new income of $1,200 from Upwork.",
      time: "2 mins ago",
      type: "success",
      read: false,
    },
    {
      id: "2",
      title: "Budget Alert",
      message: "You've reached 80% of your 'Food' budget for this month.",
      time: "4 hours ago",
      type: "warning",
      read: false,
    },
    {
      id: "3",
      title: "System Update",
      message: "Dashboard features have been updated. Check out the new search!",
      time: "Yesterday",
      type: "info",
      read: true,
    }
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
        }
      } catch (err) {
        console.error("Failed to fetch user:", err);
      }
    }
    fetchUser();
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMarkAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleDelete = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) {
        window.location.href = "/login";
      }
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 h-20 z-50 flex items-center justify-between px-4 md:px-10 glass-nav">
      <style jsx>{`
        .glass-nav {
          background: rgba(5, 5, 5, 0.6);
          backdrop-filter: blur(16px) saturate(180%);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 4px 30px rgba(0, 0, 0, 0.1);
        }
      `}</style>

      {/* Brand & Navigation */}
      <div className="flex items-center gap-4 lg:gap-6 xl:gap-12 flex-shrink-0">
        <button 
          className="lg:hidden p-2 text-gray-400 hover:text-white transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        <div className="flex items-center gap-2 md:gap-3 text-xl md:text-2xl font-black bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent select-none">
          <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-blue-400 flex items-center justify-center text-white text-[10px] md:text-xs shadow-lg shadow-blue-500/20">P</div>
          <span className="hidden sm:inline">Wealth</span>
        </div>

        <nav className="hidden lg:flex items-center gap-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-300 ${
                  isActive 
                    ? "text-white bg-white/10 shadow-inner" 
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <item.icon size={18} className={isActive ? "text-blue-500" : "group-hover:text-white"} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          ref={mobileMenuRef}
          className="absolute top-20 left-0 right-0 bg-[#0a0a0a]/95 backdrop-blur-2xl border-b border-white/10 p-6 flex flex-col gap-2 lg:hidden animate-in slide-in-from-top duration-300"
        >
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-4 p-4 rounded-2xl text-base font-bold transition-all ${
                  isActive 
                    ? "text-white bg-white/10 shadow-inner" 
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <item.icon size={20} className={isActive ? "text-blue-500" : ""} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Global Actions */}
      <div className="flex items-center gap-2 md:gap-6 flex-1 justify-end min-w-0">
        <div className="hidden sm:flex items-center gap-3 bg-white/[0.03] px-3 md:px-4 py-2 md:py-2.5 rounded-2xl border border-white/5 flex-1 max-w-xs md:max-w-md focus-within:border-blue-500/30 focus-within:bg-white/[0.06] transition-all shadow-inner group">
          <Search size={18} className="text-gray-500 group-focus-within:text-blue-500 transition-colors shrink-0" />
          <input 
            type="text" 
            placeholder="Search..." 
            className="bg-transparent border-none outline-none text-sm w-full text-white placeholder:text-gray-600 font-medium"
            value={globalSearchTerm}
            onChange={(e) => setGlobalSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 md:gap-4 flex-shrink-0">
          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className={`relative p-2 md:p-2.5 rounded-xl transition-all ${isNotificationsOpen ? "bg-blue-500/10 text-blue-500" : "text-gray-400 hover:text-white hover:bg-white/5"}`}
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2.5 h-2.5 bg-blue-500 rounded-full border-2 border-[#050505] animate-pulse shadow-lg shadow-blue-500/50"></span>
              )}
            </button>

            {isNotificationsOpen && (
              <NotificationDropdown 
                notifications={notifications}
                onMarkAsRead={handleMarkAsRead}
                onDelete={handleDelete}
                onClearAll={handleClearAll}
                onClose={() => setIsNotificationsOpen(false)}
              />
            )}
          </div>

          <div className="flex items-center gap-2 md:gap-4 pl-2 md:pl-4 border-l border-white/10 relative" ref={profileRef}>
            <div className="text-right hidden xl:block select-none cursor-pointer group" onClick={() => setIsProfileOpen(!isProfileOpen)}>
              <p className="text-sm font-black text-white group-hover:text-blue-400 transition-colors line-clamp-1">{user?.name || "Guest User"}</p>
              <p className="text-[10px] uppercase tracking-widest text-gray-500 font-bold">{user ? "Premium Member" : "Welcome"}</p>
            </div>
            <div 
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="w-10 h-10 md:w-11 md:h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 p-[1.5px] cursor-pointer hover:scale-105 active:scale-95 transition-all shadow-xl shadow-blue-900/20"
            >
              <div className="w-full h-full rounded-[14px] bg-[#050505] flex items-center justify-center overflow-hidden">
                <UserAvatar avatarName={user?.avatar} className="text-white" />
              </div>
            </div>

            {isProfileOpen && user && (
              <UserProfileDropdown 
                user={user}
                onLogout={handleLogout}
                onClose={() => setIsProfileOpen(false)}
              />
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

