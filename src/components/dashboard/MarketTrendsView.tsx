'use client';

import React, { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Search,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Layers,
  Activity,
  X,
  ChevronRight,
  CheckCircle2,
  Clock
} from 'lucide-react';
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

interface TickerAsset {
  symbol: string;
  price: number;
  change: number;
  isUp: boolean;
}

interface AiInsight {
  id: string;
  title: string;
  category: 'Bullish' | 'Neutral' | 'Bearish' | 'Alert';
  time: string;
  shortDesc: string;
  fullAnalysis: string;
  impactLevel: 'High' | 'Medium' | 'Low';
  affectedSectors: string[];
}

export const MarketTrendsView: React.FC = () => {
  // State for refresh
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState('Just now');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPeriod, setSelectedPeriod] = useState<'1D' | '1W' | '1M' | '3M' | '1Y'>('1M');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Bullish' | 'Neutral' | 'Bearish' | 'Alert'>('All');
  const [activeInsightModal, setActiveInsightModal] = useState<AiInsight | null>(null);

  // Live Ticker State
  const [tickers, setTickers] = useState<TickerAsset[]>([
    { symbol: 'AAPL', price: 181.18, change: 2.4, isUp: true },
    { symbol: 'TSLA', price: 179.24, change: 1.8, isUp: true },
    { symbol: 'NVDA', price: 924.15, change: 3.2, isUp: true },
    { symbol: 'BTC', price: 67420.00, change: 4.5, isUp: true },
    { symbol: 'ETH', price: 3512.50, change: 2.7, isUp: true },
    { symbol: 'VOO', price: 468.25, change: 0.8, isUp: true },
    { symbol: 'SPY', price: 510.40, change: -0.4, isUp: false },
    { symbol: 'GOLD', price: 2180.20, change: -0.1, isUp: false },
  ]);

  // Overview indices
  const overviewMetrics = [
    { title: 'Market Sentiment', value: 'BULLISH', change: '68% Buyer Index', isUp: true, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
    { title: 'S&P 500', value: '5,110.40', change: '+0.42% Today', isUp: true, color: 'text-slate-900 bg-white border-slate-200' },
    { title: 'Nasdaq Composite', value: '16,288.10', change: '+0.85% Today', isUp: true, color: 'text-slate-900 bg-white border-slate-200' },
    { title: 'Bitcoin', value: '$67,420.00', change: '+4.50% Today', isUp: true, color: 'text-slate-900 bg-white border-slate-200' },
    { title: 'Volatility (VIX)', value: '13.45', change: '-2.10% Today', isUp: false, color: 'text-slate-900 bg-white border-slate-200' },
  ];

  // Sector Data
  const sectors = [
    { name: 'Technology', change: 2.4, isUp: true, weight: 85 },
    { name: 'Healthcare', change: -0.3, isUp: false, weight: 45 },
    { name: 'Financials', change: 1.1, isUp: true, weight: 65 },
    { name: 'Energy', change: -0.8, isUp: false, weight: 35 },
    { name: 'Consumer Discretionary', change: 0.6, isUp: true, weight: 55 },
    { name: 'Real Estate', change: 1.5, isUp: true, weight: 40 },
  ];

  // AI Insights
  const insights: AiInsight[] = [
    {
      id: '1',
      title: 'Fed Signals Rate Stability & Plateau',
      category: 'Bullish',
      time: '2 hours ago',
      shortDesc: 'Central bank hints at rate ceilings remaining intact, easing fixed-income pressure and supporting equities.',
      fullAnalysis: 'Federal Reserve committee commentary suggests monetary policy has reached terminal neutral rates. Inflation indicators continue cooling toward 2.1% baseline, reducing yield curve volatility. Fixed income instruments present attractive real yield buffers while risk assets gain momentum.',
      impactLevel: 'High',
      affectedSectors: ['Equities', 'Bonds', 'Real Estate']
    },
    {
      id: '2',
      title: 'AI Semiconductor Highs & Valuation Multiples',
      category: 'Neutral',
      time: '5 hours ago',
      shortDesc: 'Semiconductors rally to record valuation multiples. AI infrastructure capex remains strong.',
      fullAnalysis: 'Leading semiconductor foundries reported record forward guidance driven by datacenter accelerator expansion. While fundamentals remain robust, price-to-earnings multiples indicate short-term overbought conditions requiring disciplined rebalancing.',
      impactLevel: 'High',
      affectedSectors: ['Technology', 'Hardware']
    },
    {
      id: '3',
      title: 'Alternative Fixed Yields Outperform Index Benchmarks',
      category: 'Alert',
      time: '1 day ago',
      shortDesc: 'Private credit and structured yield instruments outperforming traditional aggregate bond indexes.',
      fullAnalysis: 'Private debt structures and senior secured loans continue yielding 8.5-10.2% annualized cash flows. Investors are advised to monitor liquidity locks and credit default swaps to preserve capital protection.',
      impactLevel: 'Medium',
      affectedSectors: ['Fixed Income', 'Private Credit']
    },
    {
      id: '4',
      title: 'Tech Earnings Guidance Momentum',
      category: 'Bullish',
      time: '1 day ago',
      shortDesc: 'Enterprise cloud adoption and SaaS profitability metrics beat Wall Street estimates by 4.2%.',
      fullAnalysis: 'Q2 enterprise software earnings demonstrate improving net revenue retention (NRR) above 120%. Operational cost efficiencies achieved over the past fiscal quarters are flowing directly to free cash flow margins.',
      impactLevel: 'Medium',
      affectedSectors: ['Technology', 'Cloud Computing']
    },
    {
      id: '5',
      title: 'Commercial Real Estate Liquidity Constraints',
      category: 'Bearish',
      time: '2 days ago',
      shortDesc: 'Refinancing waves in urban office assets creating selective yield drag across specific REITs.',
      fullAnalysis: 'Legacy debt maturities expiring in 2026 require recapitalization at elevated rates. Investors holding REIT allocations should prioritize residential and industrial logistics portfolios over office sector exposure.',
      impactLevel: 'High',
      affectedSectors: ['Real Estate', 'REITs']
    }
  ];

  // Dynamic Chart Datasets based on selectedPeriod
  const chartDatasets: Record<string, { labels: string[]; data: number[] }> = {
    '1D': {
      labels: ['09:30', '11:00', '12:30', '14:00', '15:30', '16:00'],
      data: [5080, 5092, 5088, 5102, 5108, 5110]
    },
    '1W': {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      data: [5020, 5045, 5038, 5080, 5110]
    },
    '1M': {
      labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
      data: [4950, 4990, 5040, 5110]
    },
    '3M': {
      labels: ['Month 1', 'Month 2', 'Month 3'],
      data: [4800, 4920, 5110]
    },
    '1Y': {
      labels: ['Q1', 'Q2', 'Q3', 'Q4'],
      data: [4450, 4700, 4900, 5110]
    }
  };

  const currentChart = chartDatasets[selectedPeriod];

  const chartData = useMemo(() => ({
    labels: currentChart.labels,
    datasets: [
      {
        label: 'S&P 500 Index',
        data: currentChart.data,
        borderColor: '#0284C7',
        borderWidth: 3,
        backgroundColor: (context: any) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 260);
          gradient.addColorStop(0, 'rgba(2, 132, 199, 0.2)');
          gradient.addColorStop(1, 'rgba(2, 132, 199, 0.0)');
          return gradient;
        },
        fill: true,
        tension: 0.35,
        pointBackgroundColor: '#0284C7',
        pointBorderColor: '#FFFFFF',
        pointBorderWidth: 2,
        pointRadius: 4
      }
    ]
  }), [currentChart]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0F172A',
        padding: 10,
        cornerRadius: 10
      }
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#64748B', font: { size: 11, weight: 600 } } },
      y: { grid: { color: 'rgba(15, 23, 42, 0.04)' }, ticks: { color: '#64748B', font: { size: 11 } } }
    }
  }), []);

  // Filtered insights
  const filteredInsights = insights.filter((item) => {
    const matchesFilter = activeFilter === 'All' || item.category === activeFilter;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.shortDesc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Refresh handler
  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setTickers((prev) =>
        prev.map((t) => ({
          ...t,
          price: parseFloat((t.price * (1 + (Math.random() * 0.006 - 0.003))).toFixed(2)),
          change: parseFloat((t.change + (Math.random() * 0.4 - 0.2)).toFixed(1))
        }))
      );
      setLastRefreshed(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setIsRefreshing(false);
    }, 800);
  };

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'Bullish':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Neutral':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'Bearish':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Alert':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 font-heading flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-sky-600" /> Market Trends
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            Real-time market intelligence and AI-powered trend analysis
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Market Status */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Markets Open</span>
          </div>

          {/* Refresh Button */}
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs transition cursor-pointer active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Refreshing...' : 'Refresh Market Data'}</span>
          </button>
        </div>
      </div>

      {/* Live Ticker Bar */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-md overflow-hidden relative">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          <span className="text-[11px] font-extrabold text-violet-400 uppercase tracking-widest flex items-center gap-1.5 flex-shrink-0">
            <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> Live Ticker
          </span>
          <div className="flex items-center gap-6">
            {tickers.map((asset, i) => (
              <div key={i} className="flex items-center gap-2 text-xs flex-shrink-0 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700/60">
                <span className="font-bold text-slate-100">{asset.symbol}</span>
                <span className="font-mono text-slate-300">${asset.price.toLocaleString()}</span>
                <span className={`font-extrabold text-[11px] flex items-center gap-0.5 ${asset.isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {asset.isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {asset.isUp ? '+' : ''}{asset.change}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Market Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {overviewMetrics.map((m, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{m.title}</span>
            <div className="mt-2">
              <h3 className="text-xl font-black text-slate-900 font-heading">{m.value}</h3>
              <span className={`inline-flex items-center gap-1 text-[11px] font-bold mt-1 px-2 py-0.5 rounded-md border ${
                m.isUp ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}>
                {m.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Main Row: Market Performance Chart & Sector Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* Market Performance Chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between min-h-[360px]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900 font-heading">Market Performance</h3>
              <p className="text-xs text-slate-500 font-medium mt-0.5">S&P 500 Benchmark Trend Analysis</p>
            </div>

            {/* Period Selector Buttons */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              {(['1D', '1W', '1M', '3M', '1Y'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    selectedPeriod === period
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {period}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full h-[260px] relative">
            <Line data={chartData} options={chartOptions as any} />
          </div>
        </div>

        {/* Sector Performance Grid */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900 font-heading">Sector Performance</h3>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">6 Sectors</span>
            </div>

            <div className="space-y-3.5 mt-4">
              {sectors.map((sec, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-800">{sec.name}</span>
                    <span className={sec.isUp ? 'text-emerald-600' : 'text-rose-600'}>
                      {sec.isUp ? '+' : ''}{sec.change}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${sec.isUp ? 'bg-emerald-500' : 'bg-rose-500'}`}
                      style={{ width: `${sec.weight}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* AI Market Intelligence & Filter Section */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-extrabold text-slate-900 font-heading flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-600" /> AI Market Intelligence
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Filtered macro feeds and algorithmic strategy alerts
            </p>
          </div>

          {/* Search & Category Filter Chips */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative w-44">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter insights..."
                className="w-full bg-slate-100 text-xs font-medium text-slate-800 placeholder-slate-400 pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 outline-none"
              />
            </div>

            {(['All', 'Bullish', 'Neutral', 'Bearish', 'Alert'] as const).map((chip) => (
              <button
                key={chip}
                onClick={() => setActiveFilter(chip)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition cursor-pointer border ${
                  activeFilter === chip
                    ? 'bg-violet-600 text-white border-violet-600 shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                }`}
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredInsights.length === 0 ? (
            <div className="col-span-full py-12 text-center text-xs text-slate-400">
              No market insights match the selected filter.
            </div>
          ) : (
            filteredInsights.map((insight) => (
              <div
                key={insight.id}
                className="p-5 rounded-2xl bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-violet-300 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between gap-3 group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-slate-400 font-semibold">{insight.time}</span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold border tracking-wider ${getCategoryBadge(insight.category)}`}>
                      {insight.category.toUpperCase()}
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 group-hover:text-violet-700 transition">
                    {insight.title}
                  </h4>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    "{insight.shortDesc}"
                  </p>
                </div>

                <button
                  onClick={() => setActiveInsightModal(insight)}
                  className="pt-3 border-t border-slate-200/70 flex items-center justify-between text-xs font-bold text-violet-700 hover:text-violet-900 transition cursor-pointer"
                >
                  <span>Read Full Analysis</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Insight Analysis Modal */}
      {activeInsightModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-lg font-sans animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className={`px-2.5 py-0.5 rounded-md text-xs font-extrabold border ${getCategoryBadge(activeInsightModal.category)}`}>
                {activeInsightModal.category.toUpperCase()} INSIGHT
              </span>
              <button
                onClick={() => setActiveInsightModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="my-4 space-y-3">
              <h3 className="text-lg font-extrabold text-slate-900 font-heading">
                {activeInsightModal.title}
              </h3>

              <div className="flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {activeInsightModal.time}</span>
                <span>•</span>
                <span>Impact: <strong className="text-slate-700">{activeInsightModal.impactLevel}</strong></span>
              </div>

              <div className="p-4 rounded-xl bg-violet-50/60 border border-violet-100 text-xs text-slate-800 leading-relaxed font-medium">
                {activeInsightModal.fullAnalysis}
              </div>

              <div className="pt-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">Affected Asset Classes</span>
                <div className="flex gap-2">
                  {activeInsightModal.affectedSectors.map((sec, idx) => (
                    <span key={idx} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold text-[11px] border border-slate-200">
                      {sec}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setActiveInsightModal(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition cursor-pointer"
              >
                Close Analysis
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
