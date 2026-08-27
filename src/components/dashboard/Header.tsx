'use client';

import React, { useState } from 'react';
import {
  Search,
  Bell,
  Calendar,
  Download,
  Check,
  Trash2,
  X
} from 'lucide-react';

interface HeaderProps {
  userName: string;
  notifications: Array<{ id: number; type: string; text: string; time: string; read: boolean }>;
  notifOpen: boolean;
  setNotifOpen: (open: boolean) => void;
  onMarkRead: (id: number) => void;
  onClearNotifs: () => void;
  onExportReport: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  userName,
  notifications,
  notifOpen,
  setNotifOpen,
  onMarkRead,
  onClearNotifs,
  onExportReport
}) => {
  const unreadCount = notifications.filter((n) => !n.read).length;
  const displayName = userName || 'Mock';

  const getInitials = (name: string) => {
    if (!name) return 'MK';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <header className="w-full bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-8 py-4 flex flex-col gap-3 flex-shrink-0 z-20 font-sans shadow-xs">
      {/* Top Header Row */}
      <div className="flex items-center justify-between gap-4">
        {/* Left Welcome Title */}
        <div className="flex flex-col">
          <h1 className="text-xl font-extrabold text-slate-900 font-heading tracking-tight flex items-center gap-2">
            Welcome back, {displayName}! <span className="animate-wave inline-block origin-bottom-right">👋</span>
          </h1>
          <p className="text-xs font-medium text-slate-500 mt-0.5">
            Here's your portfolio overview and AI-powered insights.
          </p>
        </div>

        {/* Right Controls: Search, Notification, Profile */}
        <div className="flex items-center gap-3">
          {/* Search Box */}
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search anything..."
              className="w-full bg-slate-100/80 hover:bg-slate-100 focus:bg-white text-xs font-medium text-slate-800 placeholder-slate-400 pl-9 pr-4 py-2 rounded-xl border border-slate-200/60 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10 transition-all outline-none"
            />
          </div>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen(!notifOpen)}
              className="relative p-2 rounded-xl bg-slate-100/80 hover:bg-slate-200/70 border border-slate-200/60 text-slate-600 hover:text-slate-900 transition-all cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white font-bold text-[9px] flex items-center justify-center border-2 border-white shadow-xs">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification Menu */}
            {notifOpen && (
              <div className="absolute right-0 mt-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200/90 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-heading font-bold text-xs text-slate-900">Notifications</span>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-violet-100 text-violet-700 font-bold text-[10px]">
                        {unreadCount} new
                      </span>
                    )}
                  </div>
                  {notifications.length > 0 && (
                    <button
                      onClick={onClearNotifs}
                      className="text-[11px] font-medium text-slate-400 hover:text-slate-600 flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Clear
                    </button>
                  )}
                </div>

                <div className="flex flex-col gap-2 max-h-64 overflow-y-auto my-2 py-1 pr-1">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-6">No notifications</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() => onMarkRead(n.id)}
                        className={`p-3 rounded-xl border text-xs transition-all cursor-pointer ${
                          n.read
                            ? 'bg-slate-50/60 border-slate-100 text-slate-500'
                            : 'bg-violet-50/50 border-violet-100 text-slate-800 font-medium'
                        }`}
                      >
                        <div className="flex justify-between items-start gap-2">
                          <p className="leading-snug text-xs">{n.text}</p>
                          {!n.read && <span className="w-2 h-2 rounded-full bg-violet-600 flex-shrink-0 mt-1" />}
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1.5 block">{n.time}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Header Profile Circle */}
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center border-2 border-white shadow-xs">
            {getInitials(displayName)}
          </div>
        </div>
      </div>

      {/* Sub Header Action Bar */}
      <div className="flex items-center justify-between pt-1 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-slate-600 text-[11px] uppercase tracking-wider">
            Live Market Feed Connected
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Date Selector */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100/90 text-slate-700 font-medium text-xs border border-slate-200/80">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span>May 27 – Jun 27, 2026</span>
          </div>

          {/* Export Report Button */}
          <button
            onClick={onExportReport}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-semibold text-xs shadow-xs transition-all cursor-pointer active:scale-95"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>
        </div>
      </div>
    </header>
  );
};
