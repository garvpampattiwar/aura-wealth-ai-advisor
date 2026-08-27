'use client';

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Sparkles,
  ShieldAlert,
  Sliders,
  Target,
  TrendingUp,
  FileText,
  LogOut,
  CheckCircle2
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userName: string;
  userTier: string;
  onLogout: () => void;
  unreadCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  userName,
  userTier,
  onLogout,
  unreadCount = 0
}) => {
  const router = useRouter();
  const pathname = usePathname();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, route: '/dashboard' },
    { id: 'advisor', label: 'AI Advisor', icon: Sparkles, badge: 'AI', route: '/ai-advisor' },
    { id: 'risk', label: 'Risk Profile', icon: ShieldAlert, route: '/risk-profile' },
    { id: 'optimizer', label: 'Optimizer', icon: Sliders, route: '/optimizer' },
    { id: 'goals', label: 'Goal Planner', icon: Target, route: '/goal-planner' },
    { id: 'market', label: 'Market Trends', icon: TrendingUp, route: '/market-trends' },
    { id: 'reports', label: 'Reports', icon: FileText, route: '/reports' }
  ];

  const getInitials = (name: string) => {
    if (!name) return 'MK';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.substring(0, 2).toUpperCase();
  };

  const handleNavClick = (item: typeof navItems[0]) => {
    setActiveTab(item.id);
    if (pathname && pathname !== item.route) {
      router.push(item.route);
    }
  };

  const checkIsActive = (item: typeof navItems[0]) => {
    if (pathname === item.route) return true;
    if (pathname === '/dashboard' && activeTab === item.id) return true;
    return activeTab === item.id;
  };

  return (
    <aside className="w-64 h-full bg-[#0A0F1D] text-slate-100 flex flex-col justify-between p-5 flex-shrink-0 z-30 relative shadow-2xl border-r border-slate-800/60 font-sans">
      {/* Header Logo */}
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3 px-2 pt-1 cursor-pointer" onClick={() => router.push('/dashboard')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 via-indigo-600 to-cyan-400 flex items-center justify-center text-white font-black text-lg shadow-lg shadow-violet-500/25 border border-white/20">
            A
          </div>
          <div className="flex flex-col">
            <span className="font-heading font-black tracking-wider text-base text-white leading-none">
              AURA WEALTH
            </span>
            <span className="text-[10px] font-semibold text-violet-400 tracking-widest uppercase mt-1">
              AI Wealth Advisor
            </span>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex flex-col gap-1.5 mt-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = checkIsActive(item);
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-600/25 border border-violet-400/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="px-1.5 py-0.5 text-[9px] font-bold tracking-wider rounded-md bg-violet-500/30 text-violet-300 border border-violet-400/30">
                    {item.badge}
                  </span>
                )}
                {item.id === 'advisor' && unreadCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Card */}
      <div className="flex flex-col gap-3 pt-4 border-t border-slate-800/80">
        <div className="flex items-center justify-between px-2 py-2 rounded-xl bg-slate-900/60 border border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-500 flex items-center justify-center font-bold text-xs text-white shadow-inner border border-white/20">
              {getInitials(userName)}
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs font-bold text-white leading-tight truncate max-w-[100px]">
                {userName || 'Mock'}
              </span>
              <div className="flex items-center gap-1 mt-0.5">
                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />
                <span className="text-[9px] font-bold text-violet-300 uppercase tracking-wider">
                  {userTier || 'PRIVATE CLIENT'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="w-full py-2.5 px-3 rounded-xl border border-slate-800 hover:border-rose-500/30 bg-slate-900/40 hover:bg-rose-500/10 text-slate-400 hover:text-rose-400 font-semibold text-xs transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
