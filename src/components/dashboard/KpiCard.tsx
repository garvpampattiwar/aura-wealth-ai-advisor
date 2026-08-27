'use client';

import React from 'react';
import {
  TrendingUp,
  DollarSign,
  Cpu,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Sparkles
} from 'lucide-react';

interface KpiData {
  totalValue: number;
  dailyEarnings: number;
  dailyEarningsPct: number;
  optimizationScore: number;
  healthScore: number;
}

interface KpiCardProps {
  data: KpiData;
}

export const KpiCard: React.FC<KpiCardProps> = ({ data }) => {
  const cards = [
    {
      title: 'Total Portfolio Value',
      value: `$${data.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      badge: '+$24,150.80 (7.96%)',
      isPositive: true,
      subtitle: 'YTD Growth',
      icon: DollarSign,
      accentColor: 'from-emerald-500/10 to-teal-500/5',
      iconBg: 'bg-emerald-100 text-emerald-600',
      badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
    },
    {
      title: 'Daily Net Earnings',
      value: `${data.dailyEarnings >= 0 ? '+' : ''}$${data.dailyEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      badge: `${data.dailyEarningsPct >= 0 ? '+' : ''}${data.dailyEarningsPct}% Today`,
      isPositive: data.dailyEarningsPct >= 0,
      subtitle: 'Daily variance calculation',
      icon: Activity,
      accentColor: 'from-cyan-500/10 to-blue-500/5',
      iconBg: 'bg-cyan-100 text-cyan-600',
      badgeBg: data.dailyEarningsPct >= 0 ? 'bg-cyan-50 text-cyan-700 border-cyan-200/60' : 'bg-rose-50 text-rose-700 border-rose-200/60'
    },
    {
      title: 'AI Optimization Score',
      value: `${data.optimizationScore}%`,
      badge: 'Rebalance target drift',
      isPositive: true,
      subtitle: 'AI calibrated weight score',
      icon: Sparkles,
      accentColor: 'from-violet-500/10 to-purple-500/5',
      iconBg: 'bg-violet-100 text-violet-600',
      badgeBg: 'bg-violet-50 text-violet-700 border-violet-200/60'
    },
    {
      title: 'Aura Health Index',
      value: `${data.healthScore} / 100`,
      badge: 'Comprehensive allocation health',
      isPositive: true,
      subtitle: 'Risk & liquidity rating',
      icon: ShieldCheck,
      accentColor: 'from-indigo-500/10 to-blue-500/5',
      iconBg: 'bg-indigo-100 text-indigo-600',
      badgeBg: 'bg-indigo-50 text-indigo-700 border-indigo-200/60'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="group relative bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between overflow-hidden"
          >
            {/* Soft Ambient Background Glow */}
            <div className={`absolute top-0 right-0 w-32 h-32 rounded-full bg-gradient-to-bl ${card.accentColor} blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-500`} />

            <div>
              {/* Header Row */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 tracking-wide uppercase">
                  {card.title}
                </span>
                <div className={`w-8 h-8 rounded-xl ${card.iconBg} flex items-center justify-center shadow-xs`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>

              {/* Main Number Focal Point */}
              <div className="mt-3">
                <h3 className="text-2xl font-black text-slate-900 font-heading tracking-tight">
                  {card.value}
                </h3>
              </div>
            </div>

            {/* Metric Footer */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-bold ${card.badgeBg}`}>
                {card.isPositive ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                {card.badge}
              </span>
              <span className="text-[10px] text-slate-400 font-medium truncate">
                {card.subtitle}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
