"use client";

import React from "react";
import Link from "next/link";
import UserAvatar from "./UserAvatar";
import { Settings, CreditCard, LogOut, ChevronRight } from "lucide-react";

interface UserProfileDropdownProps {
  user: {
    name: string;
    email: string;
    avatar?: string;
  };
  onLogout: () => void;
  onClose: () => void;
}

export default function UserProfileDropdown({ user, onLogout, onClose }: UserProfileDropdownProps) {
  return (
    <div className="absolute top-12 right-0 w-64 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-200 overflow-hidden">
      <div className="p-4 border-b border-white/5 bg-white/[0.02]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white border border-white/10 shadow-lg overflow-hidden">
            <UserAvatar avatarName={user.avatar} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">{user.name}</p>
            <p className="text-xs text-gray-500 truncate">{user.email}</p>
          </div>
        </div>
      </div>

      <div className="p-2">
        <Link 
          href="/dashboard/settings"
          onClick={onClose}
          className="w-full flex items-center justify-between p-3 text-sm text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all group"
        >
          <div className="flex items-center gap-3">
            <Settings size={18} className="group-hover:text-blue-500 transition-colors" />
            <span>Profile Settings</span>
          </div>
          <ChevronRight size={14} className="text-gray-600" />
        </Link>
        
        <button className="w-full flex items-center justify-between p-3 text-sm text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition-all group">
          <div className="flex items-center gap-3">
            <CreditCard size={18} className="group-hover:text-emerald-500 transition-colors" />
            <span>Billing & Plan</span>
          </div>
          <ChevronRight size={14} className="text-gray-600" />
        </button>
      </div>

      <div className="p-2 border-t border-white/5">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-3 p-3 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-all group"
        >
          <LogOut size={18} className="group-hover:scale-110 transition-transform" />
          <span className="font-medium">Logout</span>
        </button>
      </div>
      
      <div className="p-3 bg-white/[0.01] text-center border-t border-white/5">
        <button 
          onClick={onClose}
          className="text-[10px] uppercase tracking-wider font-bold text-gray-600 hover:text-gray-400 transition-colors"
        >
          Close Menu
        </button>
      </div>
    </div>
  );
}
