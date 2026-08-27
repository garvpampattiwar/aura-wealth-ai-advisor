'use client';

import React from 'react';
import { ArrowUpRight, Layers } from 'lucide-react';

interface AssetDetail {
  name: string;
  ticker: string;
  currentPct: number;
  targetPct: number;
  color: string;
  yield?: number;
}

interface AllocationHeatmapProps {
  assets: Record<string, AssetDetail>;
}

export const AllocationHeatmap: React.FC<AllocationHeatmapProps> = ({ assets }) => {
  const assetList = Object.values(assets).sort((a, b) => b.currentPct - a.currentPct);

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex flex-col">
          <h3 className="text-base font-bold text-slate-900 font-heading tracking-tight flex items-center gap-2">
            Portfolio Allocation
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Visual Weight Scale
          </p>
        </div>
        <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-md">
          5 Classes
        </span>
      </div>

      {/* Asset Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5 mt-2">
        {assetList.map((asset, idx) => {
          const isDrifting = Math.abs(asset.currentPct - asset.targetPct) > 2;
          return (
            <div
              key={idx}
              className="bg-slate-50/70 hover:bg-white rounded-xl p-4 border border-slate-200/70 hover:border-slate-300 shadow-2xs hover:shadow-sm transition-all flex flex-col justify-between"
            >
              {/* Top row: Ticker + Color pill */}
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200 shadow-2xs">
                  {asset.ticker}
                </span>
                <span
                  className="w-2.5 h-2.5 rounded-full shadow-2xs"
                  style={{ backgroundColor: asset.color }}
                />
              </div>

              {/* Asset Name */}
              <div className="mt-3">
                <h4 className="text-xs font-bold text-slate-800 truncate">
                  {asset.name}
                </h4>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-xl font-black text-slate-900 font-heading">
                    {asset.currentPct}%
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    (Target {asset.targetPct}%)
                  </span>
                </div>
              </div>

              {/* Visual Scale Progress Bar */}
              <div className="mt-3">
                <div className="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${asset.currentPct}%`,
                      backgroundColor: asset.color
                    }}
                  />
                </div>
              </div>

              {/* Bottom yield / trend */}
              <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500 font-medium">
                <span>Annual Yield</span>
                <span className="font-bold text-emerald-600 flex items-center gap-0.5">
                  <ArrowUpRight className="w-2.5 h-2.5" />
                  {asset.yield ? `${asset.yield}%` : '4.5%'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
