'use client';

import React, { useMemo } from 'react';
import { ArrowRight, Sliders } from 'lucide-react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

interface StrategicTargetsProps {
  assets: Record<string, { name: string; ticker: string; currentPct: number; targetPct: number; color: string }>;
  onOptimizeClick: () => void;
}

export const StrategicTargets: React.FC<StrategicTargetsProps> = ({ assets, onOptimizeClick }) => {
  const assetList = Object.values(assets);

  const donutData = useMemo(() => ({
    labels: assetList.map((a) => a.name),
    datasets: [
      {
        data: assetList.map((a) => a.currentPct),
        backgroundColor: assetList.map((a) => a.color),
        borderWidth: 3,
        borderColor: '#FFFFFF',
        hoverBorderColor: '#FFFFFF',
        hoverOffset: 6
      }
    ]
  }), [assetList]);

  const donutOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    cutout: '72%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0F172A',
        titleFont: { size: 12, weight: 'bold' },
        bodyFont: { size: 12 },
        padding: 10,
        cornerRadius: 10,
        callbacks: {
          label: (context: any) => `Allocation: ${context.raw}%`
        }
      }
    }
  }), []);

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex flex-col">
          <h3 className="text-base font-bold text-slate-900 font-heading tracking-tight">
            Strategic Targets
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Asset Class Breakdown
          </p>
        </div>

        <button
          onClick={onOptimizeClick}
          className="flex items-center gap-1.5 text-xs font-bold text-violet-700 hover:text-violet-900 bg-violet-50 hover:bg-violet-100 px-3 py-1.5 rounded-lg border border-violet-200/60 transition cursor-pointer"
        >
          <span>Optimize</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Donut Chart + Legend */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center mt-2">
        {/* Doughnut Canvas */}
        <div className="relative h-48 w-full flex items-center justify-center">
          <Doughnut data={donutData} options={donutOptions as any} />
          {/* Donut Center Summary Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total</span>
            <span className="text-lg font-black text-slate-900 font-heading">100%</span>
          </div>
        </div>

        {/* Asset Legend */}
        <div className="flex flex-col gap-2.5">
          {assetList.map((asset, i) => (
            <div key={i} className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 transition">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0 shadow-xs"
                  style={{ backgroundColor: asset.color }}
                />
                <span className="text-xs font-bold text-slate-800">{asset.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-slate-900 font-heading">{asset.currentPct}%</span>
                <span className="text-[10px] text-slate-400 font-mono">({asset.ticker})</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
