"use client";

import React from "react";
import { Bell, Check, Trash2, Info, AlertTriangle, CheckCircle } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  time: string;
  type: "info" | "warning" | "success";
  read: boolean;
}

interface NotificationDropdownProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onClose: () => void;
}

export default function NotificationDropdown({
  notifications,
  onMarkAsRead,
  onDelete,
  onClearAll,
  onClose
}: NotificationDropdownProps) {
  return (
    <div className="absolute top-12 right-0 w-80 sm:w-96 bg-[#0a0a0a] border border-white/10 rounded-2xl shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-200">
      <div className="p-4 border-b border-white/5 flex items-center justify-between">
        <h3 className="font-bold text-white flex items-center gap-2">
          <Bell size={16} className="text-blue-500" />
          Notifications
          {notifications.filter(n => !n.read).length > 0 && (
            <span className="bg-blue-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
              {notifications.filter(n => !n.read).length}
            </span>
          )}
        </h3>
        {notifications.length > 0 && (
          <button 
            onClick={onClearAll}
            className="text-xs text-gray-500 hover:text-white transition-colors flex items-center gap-1"
          >
            <Trash2 size={12} />
            Clear all
          </button>
        )}
      </div>

      <div className="max-h-[400px] overflow-y-auto">
        {notifications.length > 0 ? (
          <div className="divide-y divide-white/5">
            {notifications.map((n) => (
              <div 
                key={n.id} 
                className={cn(
                  "p-4 hover:bg-white/[0.02] transition-colors group relative",
                  !n.read && "bg-blue-500/[0.02]"
                )}
              >
                <div className="flex gap-4">
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-white/5",
                    n.type === "info" && "bg-blue-500/10 text-blue-500",
                    n.type === "warning" && "bg-orange-500/10 text-orange-500",
                    n.type === "success" && "bg-emerald-500/10 text-emerald-500"
                  )}>
                    {n.type === "info" && <Info size={18} />}
                    {n.type === "warning" && <AlertTriangle size={18} />}
                    {n.type === "success" && <CheckCircle size={18} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className={cn("text-sm font-medium", n.read ? "text-gray-300" : "text-white")}>
                        {n.title}
                      </p>
                      <span className="text-[10px] text-gray-500">{n.time}</span>
                    </div>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                </div>
                
                <div className="absolute right-4 bottom-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!n.read && (
                    <button 
                      onClick={() => onMarkAsRead(n.id)}
                      className="p-1.5 bg-white/5 hover:bg-white/10 text-blue-500 rounded-lg transition-colors"
                      title="Mark as read"
                    >
                      <Check size={14} />
                    </button>
                  )}
                  <button 
                    onClick={() => onDelete(n.id)}
                    className="p-1.5 bg-white/5 hover:bg-white/10 text-red-500 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-600">
              <Bell size={24} />
            </div>
            <p className="text-sm text-gray-500">All caught up! No recent notifications.</p>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-white/5 text-center">
        <button 
          className="text-xs font-medium text-gray-400 hover:text-white transition-colors"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
}
