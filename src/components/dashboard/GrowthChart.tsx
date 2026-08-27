'use client';

import React, { useMemo } from 'react';
import { MoreHorizontal, TrendingUp } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const GrowthChart: React.FC = () => {
  const chartData = useMemo(() => ({
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Portfolio Value ($)',
        data: [301000, 303400, 301200, 305800, 309400, 314000, 311500, 315800, 319200, 321000, 324100, 325480],
        borderColor: '#7C3AED',
        borderWidth: 3,
        backgroundColor: (context: any) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, 'rgba(124, 58, 237, 0.25)');
          gradient.addColorStop(1, 'rgba(124, 58, 237, 0.0)');
          return gradient;
        },
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#7C3AED',
        pointBorderColor: '#FFFFFF',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 7
      }
    ]
  }), []);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0F172A',
        titleFont: { size: 12, weight: 'bold' },
        bodyFont: { size: 12 },
        padding: 10,
        cornerRadius: 10,
        displayColors: false,
        callbacks: {
          label: (context: any) => `Value: $${context.raw.toLocaleString()}`
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#64748B', font: { size: 11, weight: 600 } }
      },
      y: {
        grid: { color: 'rgba(15, 23, 42, 0.04)' },
        ticks: {
          color: '#64748B',
          font: { size: 11 },
          callback: (val: any) => `$${(val / 1000).toFixed(0)}k`
        }
      }
    }
  }), []);

  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex flex-col">
          <h3 className="text-base font-bold text-slate-900 font-heading tracking-tight flex items-center gap-2">
            Portfolio Growth Performance
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            12-Month Compounded Capital Trajectory
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200/70">
            Past 12 Months · Compounded
          </span>
          <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chart Canvas Container */}
      <div className="w-full h-[280px] mt-2 relative">
        <Line data={chartData} options={chartOptions as any} />
      </div>
    </div>
  );
};
