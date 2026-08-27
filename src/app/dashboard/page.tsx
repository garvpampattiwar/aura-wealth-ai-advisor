'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, Download, Sparkles, FileText } from 'lucide-react';
import { supabase } from '@/lib/supabase';

// Import Redesigned Modular Components
import { Sidebar } from '@/components/dashboard/Sidebar';
import { Header } from '@/components/dashboard/Header';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { GrowthChart } from '@/components/dashboard/GrowthChart';
import { StrategicTargets } from '@/components/dashboard/StrategicTargets';
import { AllocationHeatmap } from '@/components/dashboard/AllocationHeatmap';
import { AiInsights } from '@/components/dashboard/AiInsights';
import {
  AiAdvisorView,
  RiskProfileView,
  OptimizerView,
  GoalPlannerView
} from '@/components/dashboard/TabViews';
import { MarketTrendsView } from '@/components/dashboard/MarketTrendsView';
import { ReportsView } from '@/components/dashboard/ReportsView';

// Constants for Thematic Models
const thematicModels: Record<string, Record<string, Record<string, number>>> = {
  standard: {
    conservative: { stocks: 25, bonds: 55, reits: 10, crypto: 0, cash: 10 },
    moderate: { stocks: 45, bonds: 30, reits: 12, crypto: 3, cash: 10 },
    aggressive: { stocks: 65, bonds: 15, reits: 10, crypto: 8, cash: 2 }
  },
  esg: {
    conservative: { stocks: 20, bonds: 60, reits: 12, crypto: 0, cash: 8 },
    moderate: { stocks: 40, bonds: 36, reits: 16, crypto: 0, cash: 8 },
    aggressive: { stocks: 60, bonds: 22, reits: 14, crypto: 0, cash: 4 }
  },
  dividend: {
    conservative: { stocks: 30, bonds: 48, reits: 14, crypto: 0, cash: 8 },
    moderate: { stocks: 48, bonds: 24, reits: 18, crypto: 0, cash: 10 },
    aggressive: { stocks: 68, bonds: 10, reits: 20, crypto: 0, cash: 2 }
  },
  tech: {
    conservative: { stocks: 35, bonds: 42, reits: 8, crypto: 5, cash: 10 },
    moderate: { stocks: 52, bonds: 18, reits: 10, crypto: 12, cash: 8 },
    aggressive: { stocks: 70, bonds: 5, reits: 5, crypto: 18, cash: 2 }
  },
  defensive: {
    conservative: { stocks: 15, bonds: 65, reits: 10, crypto: 0, cash: 10 },
    moderate: { stocks: 30, bonds: 50, reits: 10, crypto: 0, cash: 10 },
    aggressive: { stocks: 50, bonds: 30, reits: 10, crypto: 2, cash: 8 }
  }
};

const quizQuestions = [
  {
    question: "What is your primary investment objective?",
    options: [
      { title: "Capital Preservation", desc: "Minimize drawdowns and protect core assets", score: 5 },
      { title: "Balanced Income", desc: "Stable yield with moderate capital growth", score: 15 },
      { title: "Capital Appreciation", desc: "Maximum compounding growth over time", score: 25 }
    ]
  },
  {
    question: "What is your preferred time horizon for these assets?",
    options: [
      { title: "Short Term", desc: "Under 3 years (need quick liquidity)", score: 5 },
      { title: "Medium Term", desc: "3 to 10 years (moderate horizon)", score: 15 },
      { title: "Long Term", desc: "Over 10 years (high growth orientation)", score: 25 }
    ]
  },
  {
    question: "If global markets drop 20% suddenly, how would you respond?",
    options: [
      { title: "Preserve Liquidity", desc: "Sell everything to avoid further drawdowns", score: 5 },
      { title: "Hold Asset Allocation", desc: "Maintain allocation and wait for recovery", score: 15 },
      { title: "Reallocate & Accumulate", desc: "Buy the dip and secure discounted assets", score: 25 }
    ]
  },
  {
    question: "How secure is your secondary income and cash reserve?",
    options: [
      { title: "Variable Income", desc: "Freelance/Commission based without large cushion", score: 5 },
      { title: "Stable Salary", desc: "Consistent salary with 3-6 months cash savings", score: 15 },
      { title: "Secure Capital", desc: "Asset-backed wealth or guaranteed reserve", score: 25 }
    ]
  }
];

const tickerStocks = [
  { symbol: 'AAPL', price: 181.18, change: 2.4, isUp: true },
  { symbol: 'TSLA', price: 179.24, change: 1.8, isUp: true },
  { symbol: 'NVDA', price: 924.15, change: 3.2, isUp: true },
  { symbol: 'BTC', price: 67420, change: 4.5, isUp: true },
  { symbol: 'ETH', price: 3512.50, change: 2.7, isUp: true },
  { symbol: 'VOO', price: 468.25, change: 0.8, isUp: true },
  { symbol: 'SPY', price: 510.40, change: -0.4, isUp: false },
  { symbol: 'GOLD', price: 2180.20, change: -0.1, isUp: false },
];

const econNews = [
  { title: 'Fed Signals Rate Stability', desc: 'Central bank suggests rate ceilings are intact, easing bond yield pressure.', time: '2 hours ago', impact: 'high-impact', value: 'BULLISH' },
  { title: 'AI Semiconductor Highs', desc: 'Semiconductors surge to all-time highs. Multipliers indicate slight overbought risk.', time: '5 hours ago', impact: 'positive-impact', value: 'NEUTRAL' },
  { title: 'Alternative Fixed Yields', desc: 'Private credit structures outperforming traditional indexes.', time: '1 day ago', impact: 'normal', value: 'ALERT' }
];

export default function DashboardPage() {
  const router = useRouter();

  // Lifecycle & Session state
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileLoaded, setProfileLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sessionUser, setSessionUser] = useState<any>(null);

  // Dropdown & Modal state
  const [notifOpen, setNotifOpen] = useState(false);
  const [modalData, setModalData] = useState<{ title: string; html: string; confirmText?: string; open: boolean }>({
    title: '', html: '', confirmText: 'OK', open: false
  });

  // Client global application state
  const [state, setState] = useState({
    profile: {
      name: 'Alex Vance',
      tier: 'Private Client',
      riskLevel: 'moderate',
      riskScore: 55,
      totalValue: 325480.00,
      dailyEarnings: -1420.50,
      dailyEarningsPct: 0.44,
      optimizationScore: 84
    },
    assets: {
      stocks: { name: 'US Equities', ticker: 'VTI', currentPct: 48.5, targetPct: 45, color: '#7C3AED', yield: 8.5 },
      bonds: { name: 'Fixed Income', ticker: 'BND', currentPct: 25.5, targetPct: 30, color: '#0284C7', yield: 4.2 },
      reits: { name: 'Real Estate', ticker: 'VNQ', currentPct: 13.0, targetPct: 12, color: '#10B981', yield: 5.5 },
      crypto: { name: 'Digital Assets', ticker: 'BTC/ETH', currentPct: 3.0, targetPct: 3, color: '#F59E0B', yield: 18.0 },
      cash: { name: 'Liquidity', ticker: 'USD Cash', currentPct: 10.0, targetPct: 10, color: '#64748B', yield: 4.5 }
    },
    goals: {
      type: 'growth',
      target: 1000000,
      years: 15,
      monthly: 2000,
      current: 325480
    },
    notifications: [
      { id: 1, type: 'info', text: 'Welcome to Aura Wealth. Complete the Risk Assessment card quiz to calibrate targets.', time: 'Just now', read: false },
      { id: 2, type: 'warning', text: 'Equities Drift Alert: US Equities is currently 3.5% above target weights.', time: '10m ago', read: false }
    ],
    activeModel: 'standard'
  });

  // AI Chat state
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'advisor'; text: string; time: string }>>([
    { sender: 'advisor', text: "Welcome to your AI wealth portal, Alex. I am Aria, your private investment advisor. I have analyzed your portfolio details. Currently, you have a Moderate Risk Profile with YTD returns of 7.96%. How can I help you optimize your wealth today?", time: '7:15 PM' }
  ]);
  const [chatTyping, setChatTyping] = useState(false);

  // Risk profile quiz state
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<number[]>([]);

  // Optimizer sliders state
  const [simAssets, setSimAssets] = useState(state.assets);
  const [isRebalancing, setIsRebalancing] = useState(false);

  // Goal Inputs state
  const [goalTargetInput, setGoalTargetInput] = useState(state.goals.target);
  const [goalYearsInput, setGoalYearsInput] = useState(state.goals.years);
  const [goalMonthlyInput, setGoalMonthlyInput] = useState(state.goals.monthly);
  const [goalCurrentInput, setGoalCurrentInput] = useState(state.goals.current);

  // Load User Session & Profile from Supabase
  useEffect(() => {
    if (!supabase) {
      setProfileLoading(false);
      setProfileLoaded(true);
      return;
    }

    supabase.auth.getSession().then((res: any) => {
      const session = res?.data?.session;
      if (session) {
        setSessionUser(session.user);
        loadUserProfile(session.user);
      } else {
        router.push('/login');
      }
    });
  }, [router]);

  // Sync simulated weights when assets change
  useEffect(() => {
    setSimAssets(state.assets);
  }, [state.assets]);

  const loadUserProfile = async (user: any) => {
    try {
      const { data: dbProfile, error } = await supabase!
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (error) throw error;

      if (dbProfile) {
        setState((prev) => ({
          ...prev,
          profile: {
            name: dbProfile.name || prev.profile.name,
            tier: dbProfile.tier || prev.profile.tier,
            riskLevel: dbProfile.risk_level || prev.profile.riskLevel,
            riskScore: dbProfile.risk_score !== undefined ? dbProfile.risk_score : prev.profile.riskScore,
            totalValue: dbProfile.total_value !== undefined ? parseFloat(dbProfile.total_value) : prev.profile.totalValue,
            dailyEarnings: dbProfile.daily_earnings !== undefined ? parseFloat(dbProfile.daily_earnings) : prev.profile.dailyEarnings,
            dailyEarningsPct: dbProfile.daily_earnings_pct !== undefined ? parseFloat(dbProfile.daily_earnings_pct) : prev.profile.dailyEarningsPct,
            optimizationScore: dbProfile.optimization_score !== undefined ? dbProfile.optimization_score : prev.profile.optimizationScore
          },
          assets: dbProfile.assets || prev.assets,
          goals: dbProfile.goals || prev.goals,
          notifications: dbProfile.notifications || prev.notifications
        }));
      } else if (user) {
        const metaName = user.user_metadata?.full_name;
        if (metaName) {
          setState((prev) => ({
            ...prev,
            profile: { ...prev.profile, name: metaName }
          }));
        }
      }
      setProfileLoaded(true);
    } catch (err) {
      console.error('[DB] Error loading profile:', err);
    } finally {
      setProfileLoading(false);
    }
  };

  const syncStateToDB = async (newState: typeof state) => {
    if (!supabase || !sessionUser) return;
    try {
      await supabase
        .from('profiles')
        .update({
          name: newState.profile.name,
          tier: newState.profile.tier,
          risk_level: newState.profile.riskLevel,
          risk_score: newState.profile.riskScore,
          total_value: newState.profile.totalValue,
          daily_earnings: newState.profile.dailyEarnings,
          daily_earnings_pct: newState.profile.dailyEarningsPct,
          optimization_score: newState.profile.optimizationScore,
          assets: newState.assets,
          goals: newState.goals,
          notifications: newState.notifications,
          updated_at: new Date().toISOString()
        })
        .eq('id', sessionUser.id);
    } catch (err) {
      console.error('[DB] Error syncing state:', err);
    }
  };

  useEffect(() => {
    if (profileLoaded) {
      syncStateToDB(state);
    }
  }, [state, profileLoaded]);

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push('/login');
  };

  const addAlert = (type: string, text: string) => {
    const nextId = state.notifications.length > 0 ? Math.max(...state.notifications.map((n) => n.id)) + 1 : 1;
    const alertItem = { id: nextId, type, text, time: 'Just now', read: false };
    setState((prev) => ({ ...prev, notifications: [alertItem, ...prev.notifications] }));
  };

  const clearNotifications = () => {
    setState((prev) => ({ ...prev, notifications: [] }));
  };

  const markNotificationRead = (id: number) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
    }));
  };

  // Rebalance Calculations
  const handleSliderChange = (key: string, val: number) => {
    setSimAssets((prev: any) => ({
      ...prev,
      [key]: { ...prev[key], currentPct: val }
    }));
  };

  const getSimulatedSum = () => {
    return Object.values(simAssets).reduce((sum: number, a: any) => sum + a.currentPct, 0);
  };

  const executeRebalance = () => {
    setIsRebalancing(true);
    setTimeout(() => {
      setIsRebalancing(false);
      const newAssets = JSON.parse(JSON.stringify(simAssets));
      Object.keys(newAssets).forEach((k) => {
        newAssets[k].currentPct = newAssets[k].targetPct;
      });

      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, optimizationScore: 98 },
        assets: newAssets
      }));

      addAlert('success', 'Asset allocations rebalanced successfully. Index optimization at 98%.');
      
      setModalData({
        title: 'Transaction Execution Receipt',
        open: true,
        confirmText: 'Done',
        html: `
          <div class="flex flex-col gap-3 py-2 text-left text-xs font-sans">
            <div class="bg-violet-50 border border-violet-200 rounded-xl p-4 flex flex-col gap-2">
              <div class="flex justify-between"><span class="text-slate-500">Settled Portfolio Value:</span><strong class="text-slate-900">$${state.profile.totalValue.toLocaleString()}</strong></div>
              <div class="flex justify-between"><span class="text-slate-500">Applied Model:</span><strong class="text-slate-900">${state.activeModel.toUpperCase()} Strategy</strong></div>
              <div class="flex justify-between"><span class="text-slate-500">Optimization Index:</span><strong class="text-emerald-600 font-bold">98% Efficient</strong></div>
            </div>
            <p class="text-slate-500 leading-relaxed">Transactions executed across cost-basis tax purchase lots automatically. Standard custody clearing holds applied.</p>
          </div>
        `
      });
    }, 1600);
  };

  const resetSlidersToTarget = () => {
    setSimAssets(JSON.parse(JSON.stringify(state.assets)));
  };

  const handleApplyThematic = (theme: string) => {
    const targets = thematicModels[theme][state.profile.riskLevel];
    const newAssets = JSON.parse(JSON.stringify(state.assets));
    Object.keys(newAssets).forEach((k) => {
      newAssets[k].targetPct = targets[k];
    });

    let drift = 0;
    Object.keys(newAssets).forEach((k) => {
      drift += Math.abs(newAssets[k].currentPct - newAssets[k].targetPct);
    });
    const newScore = Math.max(50, 100 - Math.round(drift * 1.5));

    setState((prev) => ({
      ...prev,
      activeModel: theme,
      assets: newAssets,
      profile: { ...prev.profile, optimizationScore: newScore }
    }));

    addAlert('info', `Thematic template switched to ${theme.toUpperCase()}. Targets updated.`);
  };

  // AI Chat Engine
  const handleSendChatMessage = () => {
    if (!chatInput.trim()) return;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { sender: 'user' as const, text: chatInput.trim(), time };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setChatTyping(true);

    setTimeout(() => {
      setChatTyping(false);
      let reply = "I can analyze index volatility, rebalance cost lots, or project retirement variables. Ask me about rebalancing tips or risk strategies.";
      const term = userMsg.text.toLowerCase();

      if (term.includes('rebalance') || term.includes('optimize') || term.includes('drift')) {
        reply = "Equities drift occurs when high-growth asset classes (like US Equities) experience rallies, exceeding targeted thresholds. Rebalancing protects your gains by selling peak equities and accumulating liquid cash or bonds.";
      } else if (term.includes('risk') || term.includes('profile')) {
        reply = `Your risk tolerance profile is currently designated as **${state.profile.riskLevel.toUpperCase()}** (${state.profile.riskScore}/100). This channels target allocations toward US Equities (${state.assets.stocks.targetPct}%) and Fixed Income (${state.assets.bonds.targetPct}%). You can recalibrate this dynamically inside the Risk Quiz.`;
      } else if (term.includes('tax') || term.includes('harvest')) {
        reply = "Tax loss harvesting monitors cost-basis purchase dates. In down-markets, we harvest capital losses to write off tax gains, preserving market tracking index exposure via correlation swaps.";
      }

      setChatMessages((prev) => [
        ...prev,
        { sender: 'advisor', text: reply, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]);
    }, 1200);
  };

  // Risk Quiz Engine
  const handleSelectQuizOption = (optionScore: number) => {
    const nextAnswers = [...quizAnswers];
    nextAnswers[quizStep] = optionScore;
    setQuizAnswers(nextAnswers);

    if (quizStep < quizQuestions.length - 1) {
      setQuizStep(quizStep + 1);
    } else {
      const sum = nextAnswers.reduce((a, b) => a + b, 0);
      const score = Math.round((sum / 100) * 100);
      let level = 'moderate';
      if (score <= 40) level = 'conservative';
      if (score >= 76) level = 'aggressive';

      const targetMap = thematicModels[state.activeModel][level];
      const nextAssets = JSON.parse(JSON.stringify(state.assets));
      Object.keys(nextAssets).forEach((k) => {
        nextAssets[k].targetPct = targetMap[k];
      });

      let drift = 0;
      Object.keys(nextAssets).forEach((k) => {
        drift += Math.abs(nextAssets[k].currentPct - nextAssets[k].targetPct);
      });
      const optScore = Math.max(50, 100 - Math.round(drift * 1.5));

      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, riskLevel: level, riskScore: score, optimizationScore: optScore },
        assets: nextAssets
      }));

      addAlert('success', `Risk assessment complete: strategy set to ${level.toUpperCase()}.`);

      setModalData({
        title: 'Quiz Finished',
        open: true,
        confirmText: 'View Dashboard',
        html: `
          <div class="flex flex-col gap-2 py-1 text-left text-xs font-sans">
            <p>Calculated risk score: <strong>${score}/100</strong> (<strong>${level.toUpperCase()}</strong> strategy).</p>
          </div>
        `
      });

      setQuizStep(0);
      setQuizAnswers([]);
      setActiveTab('dashboard');
    }
  };

  // Goals Accumulator Calculations
  const handleApplyGoals = () => {
    setState((prev) => ({
      ...prev,
      goals: {
        type: 'growth',
        target: goalTargetInput,
        years: goalYearsInput,
        monthly: goalMonthlyInput,
        current: goalCurrentInput
      }
    }));
    addAlert('success', `Financial accumulator target synchronized.`);
  };

  const goalsProjections = useMemo(() => {
    const savingsRate = 0.045;
    const optimizedRate = 0.075;
    let sVal = goalCurrentInput;
    let oVal = goalCurrentInput;

    const sData = [sVal];
    const oData = [oVal];

    for (let i = 1; i <= goalYearsInput; i++) {
      sVal = sVal * (1 + savingsRate) + goalMonthlyInput * 12;
      oVal = oVal * (1 + optimizedRate) + goalMonthlyInput * 12;
      sData.push(Math.round(sVal));
      oData.push(Math.round(oVal));
    }

    return {
      labels: Array.from({ length: goalYearsInput + 1 }, (_, i) => `Yr ${i}`),
      datasets: [
        {
          label: 'Optimized Yield (7.5%)',
          data: oData,
          borderColor: '#0284C7',
          borderWidth: 2,
          borderDash: [5, 5],
          backgroundColor: 'rgba(2, 132, 199, 0.05)',
          fill: true,
          tension: 0.3,
          pointRadius: 0
        },
        {
          label: 'Regular Savings (4.5%)',
          data: sData,
          borderColor: '#7C3AED',
          borderWidth: 2,
          backgroundColor: 'transparent',
          fill: false,
          tension: 0.3,
          pointRadius: 0
        },
        {
          label: 'Goal Target Threshold',
          data: Array(goalYearsInput + 1).fill(goalTargetInput),
          borderColor: '#EF4444',
          borderWidth: 1.5,
          borderDash: [8, 8],
          fill: false,
          pointRadius: 0
        }
      ]
    };
  }, [goalCurrentInput, goalYearsInput, goalMonthlyInput, goalTargetInput]);

  const goalsChartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#64748B', font: { size: 10 } } },
      y: { grid: { color: 'rgba(15, 23, 42, 0.04)' }, ticks: { color: '#64748B', font: { size: 10 }, callback: (val: any) => `$${(val / 1000).toFixed(0)}k` } }
    }
  }), []);

  const calculateHealthScore = () => {
    const optScore = state.profile.optimizationScore;
    const hasCrypto = state.assets.crypto.targetPct > 0;
    const hasBonds = state.assets.bonds.targetPct > 0;
    let bonus = 0;
    if (hasCrypto && hasBonds) bonus = 5;
    return Math.min(100, Math.round(optScore * 0.95 + bonus));
  };

  const healthScore = calculateHealthScore();

  const handleExportReport = () => {
    setModalData({
      title: 'Portfolio Audit & Executive Report',
      open: true,
      confirmText: 'Close',
      html: `
        <div class="flex flex-col gap-3 py-2 text-left text-xs font-sans">
          <div class="p-4 rounded-xl bg-slate-50 border border-slate-200">
            <h4 class="font-bold text-slate-900 mb-1">Aura Wealth Portfolio Summary Report</h4>
            <p class="text-slate-600">Generated on ${new Date().toLocaleDateString()} for ${state.profile.name}.</p>
            <div class="mt-3 pt-3 border-t border-slate-200 flex justify-between font-bold">
              <span>Total Assets: $${state.profile.totalValue.toLocaleString()}</span>
              <span class="text-emerald-600">YTD Growth: +7.96%</span>
            </div>
          </div>
          <p class="text-slate-500">PDF audit breakdown with cost-basis holdings has been compiled successfully.</p>
        </div>
      `
    });
  };

  // Loading skeleton screen
  if (profileLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#F7F8FC] text-slate-900 font-sans">
        <div className="flex flex-col gap-3 items-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white font-black animate-bounce shadow-lg shadow-violet-500/20">
            A
          </div>
          <p className="text-xs font-bold tracking-widest text-slate-500 uppercase mt-2">
            Loading Aura Wealth Portal...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex bg-[#F7F8FC] text-slate-900 font-sans overflow-hidden">
      {/* 1. Left Dark Navy Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        userName={state.profile.name}
        userTier={state.profile.tier}
        onLogout={handleLogout}
        unreadCount={state.notifications.filter((n) => !n.read).length}
      />

      {/* 2. Main Workspace Layout */}
      <div className="flex-grow h-screen flex flex-col overflow-hidden">
        {/* Top Header */}
        <Header
          userName={state.profile.name}
          notifications={state.notifications}
          notifOpen={notifOpen}
          setNotifOpen={setNotifOpen}
          onMarkRead={markNotificationRead}
          onClearNotifs={clearNotifications}
          onExportReport={handleExportReport}
        />

        {/* Scrollable View Container */}
        <main className="flex-grow overflow-y-auto p-8 space-y-6">
          {/* TAB 1: MAIN DASHBOARD OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              {/* Top 4 KPI Cards */}
              <KpiCard
                data={{
                  totalValue: state.profile.totalValue,
                  dailyEarnings: state.profile.dailyEarnings,
                  dailyEarningsPct: state.profile.dailyEarningsPct,
                  optimizationScore: state.profile.optimizationScore,
                  healthScore: healthScore
                }}
              />

              {/* Middle Row: Portfolio Growth Performance & Strategic Targets */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                <div className="lg:col-span-2 min-h-[360px]">
                  <GrowthChart />
                </div>
                <div className="min-h-[360px]">
                  <StrategicTargets
                    assets={state.assets}
                    onOptimizeClick={() => setActiveTab('optimizer')}
                  />
                </div>
              </div>

              {/* Bottom Row: Portfolio Allocation Heatmap & AI Insights */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                <div className="lg:col-span-2">
                  <AllocationHeatmap assets={state.assets} />
                </div>
                <div>
                  <AiInsights news={econNews} onViewAllClick={() => setActiveTab('market')} />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: AI ADVISOR */}
          {activeTab === 'advisor' && (
            <div className="animate-in fade-in duration-300">
              <AiAdvisorView
                chatMessages={chatMessages}
                chatInput={chatInput}
                setChatInput={setChatInput}
                onSend={handleSendChatMessage}
                chatTyping={chatTyping}
                userName={state.profile.name}
              />
            </div>
          )}

          {/* TAB 3: RISK PROFILE */}
          {activeTab === 'risk' && (
            <div className="animate-in fade-in duration-300">
              <RiskProfileView
                quizStep={quizStep}
                quizQuestions={quizQuestions}
                onSelectOption={handleSelectQuizOption}
                currentRiskLevel={state.profile.riskLevel}
                currentRiskScore={state.profile.riskScore}
              />
            </div>
          )}

          {/* TAB 4: OPTIMIZER */}
          {activeTab === 'optimizer' && (
            <div className="animate-in fade-in duration-300">
              <OptimizerView
                simAssets={simAssets}
                onSliderChange={handleSliderChange}
                onExecuteRebalance={executeRebalance}
                onReset={resetSlidersToTarget}
                onApplyThematic={handleApplyThematic}
                activeModel={state.activeModel}
                isRebalancing={isRebalancing}
                simSum={getSimulatedSum()}
              />
            </div>
          )}

          {/* TAB 5: GOAL PLANNER */}
          {activeTab === 'goals' && (
            <div className="animate-in fade-in duration-300">
              <GoalPlannerView
                goalTarget={goalTargetInput}
                setGoalTarget={setGoalTargetInput}
                goalYears={goalYearsInput}
                setGoalYears={setGoalYearsInput}
                goalMonthly={goalMonthlyInput}
                setGoalMonthly={setGoalMonthlyInput}
                goalCurrent={goalCurrentInput}
                setGoalCurrent={setGoalCurrentInput}
                onApply={handleApplyGoals}
                goalsChartData={goalsProjections}
                goalsChartOptions={goalsChartOptions}
              />
            </div>
          )}

          {/* TAB 6: MARKET TRENDS */}
          {activeTab === 'market' && (
            <div className="animate-in fade-in duration-300">
              <MarketTrendsView />
            </div>
          )}

          {/* TAB 7: REPORTS */}
          {activeTab === 'reports' && (
            <div className="animate-in fade-in duration-300">
              <ReportsView />
            </div>
          )}
        </main>
      </div>

      {/* Global Dialog Modal */}
      <AnimatePresence>
        {modalData.open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 w-full max-w-md font-sans"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="text-base font-extrabold text-slate-900 font-heading">
                  {modalData.title}
                </h3>
                <button
                  onClick={() => setModalData((prev) => ({ ...prev, open: false }))}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                className="my-4"
                dangerouslySetInnerHTML={{ __html: modalData.html }}
              />

              <div className="pt-3 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setModalData((prev) => ({ ...prev, open: false }))}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                >
                  {modalData.confirmText || 'OK'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
