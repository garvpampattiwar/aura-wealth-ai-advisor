'use client';

import React from 'react';
import { Sparkles, ArrowRight, TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react';

interface NewsItem {
  title: string;
  desc: string;
  time: string;
  impact: string;
  value: string;
}

interface AiInsightsProps {
  news: NewsItem[];
  onViewAllClick: () => void;
}

export const AiInsights: React.FC<AiInsightsProps> = ({ news, onViewAllClick }) => {
  const getBadgeStyle = (value: string) => {
    switch (value.toUpperCase()) {
      case 'BULLISH':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'NEUTRAL':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'ALERT':
      case 'BEARISH':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex flex-col">
          <h3 className="text-base font-bold text-slate-900 font-heading tracking-tight flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-violet-600" />
            AI Market Insights
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Real-time Macro Portfolio Intelligence
          </p>
        </div>

        <button
          onClick={onViewAllClick}
          className="flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:text-violet-900 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg border border-violet-200/60 transition cursor-pointer"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Insights List */}
      <div className="flex flex-col gap-3">
        {news.map((item, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl bg-slate-50/70 hover:bg-violet-50/40 border border-slate-200/60 hover:border-violet-200 transition-all duration-200 flex flex-col gap-2 group cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold text-slate-400">
                {item.time}
              </span>
              <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border tracking-wider ${getBadgeStyle(item.value)}`}>
                {item.value}
              </span>
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-900 group-hover:text-violet-700 transition">
                {item.title}
              </h4>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                "{item.desc}"
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
