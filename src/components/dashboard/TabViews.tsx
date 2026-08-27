'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  ShieldCheck,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Sliders,
  Play,
  TrendingUp,
  Target,
  FileText,
  Download,
  Info,
  Layers,
  BarChart2,
  Check,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import { Line, Bar } from 'react-chartjs-2';

// ----------------------------------------------------
// 1. AI ADVISOR TAB VIEW
// ----------------------------------------------------
interface AiAdvisorViewProps {
  chatMessages: Array<{ sender: 'user' | 'advisor'; text: string; time: string }>;
  chatInput: string;
  setChatInput: (val: string) => void;
  onSend: () => void;
  chatTyping: boolean;
  userName: string;
}

export const AiAdvisorView: React.FC<AiAdvisorViewProps> = ({
  chatMessages,
  chatInput,
  setChatInput,
  onSend,
  chatTyping,
  userName
}) => {
  const quickPrompts = [
    "How can I reduce equities drift?",
    "What is tax loss harvesting?",
    "Summarize my risk exposure"
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col h-[calc(100vh-180px)] font-sans">
      {/* Header Banner */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-violet-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 font-heading">
              Aria // Private AI Advisor
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Real-Time Portfolio Intelligence & Execution Assistant
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider bg-slate-100 px-2.5 py-1 rounded-md">
            Active Calibrated State
          </span>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-grow overflow-y-auto my-4 py-2 px-1 flex flex-col gap-4">
        {chatMessages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 ${
              msg.sender === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-xs ${
                msg.sender === 'user'
                  ? 'bg-slate-900 text-white'
                  : 'bg-gradient-to-tr from-violet-600 to-indigo-600 text-white'
              }`}
            >
              {msg.sender === 'user' ? (userName ? userName[0].toUpperCase() : 'U') : 'A'}
            </div>

            <div
              className={`max-w-[75%] rounded-2xl p-4 text-xs leading-relaxed shadow-2xs ${
                msg.sender === 'user'
                  ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white rounded-tr-none'
                  : 'bg-slate-100/90 text-slate-800 border border-slate-200/60 rounded-tl-none font-medium'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>
              <span
                className={`text-[9px] block mt-1.5 ${
                  msg.sender === 'user' ? 'text-violet-200 text-right' : 'text-slate-400'
                }`}
              >
                {msg.time}
              </span>
            </div>
          </div>
        ))}

        {chatTyping && (
          <div className="flex items-center gap-2 text-xs text-slate-400 italic bg-slate-50 p-3 rounded-xl border border-slate-100 max-w-[200px]">
            <Sparkles className="w-3.5 h-3.5 text-violet-600 animate-spin" />
            <span>Aria is analyzing portfolio...</span>
          </div>
        )}
      </div>

      {/* Quick Prompt Chips */}
      <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-1">
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex-shrink-0">Suggestions:</span>
        {quickPrompts.map((prompt, i) => (
          <button
            key={i}
            onClick={() => {
              setChatInput(prompt);
            }}
            className="text-[11px] font-semibold text-slate-600 hover:text-violet-700 bg-slate-100 hover:bg-violet-50 px-3 py-1 rounded-full border border-slate-200 hover:border-violet-200 transition cursor-pointer flex-shrink-0"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <div className="flex items-center gap-3 pt-3 border-t border-slate-100 flex-shrink-0">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onSend()}
          placeholder="Ask Aria anything about your investments, taxes, or asset rebalancing..."
          className="flex-grow bg-slate-100/80 hover:bg-slate-100 focus:bg-white text-xs font-medium text-slate-800 placeholder-slate-400 px-4 py-3 rounded-xl border border-slate-200/80 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10 transition outline-none"
        />
        <button
          onClick={onSend}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-violet-500/20 transition cursor-pointer flex items-center gap-2"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};


// ----------------------------------------------------
// 2. RISK PROFILE TAB VIEW
// ----------------------------------------------------
interface RiskProfileViewProps {
  quizStep: number;
  quizQuestions: Array<{ question: string; options: Array<{ title: string; desc: string; score: number }> }>;
  onSelectOption: (score: number) => void;
  currentRiskLevel: string;
  currentRiskScore: number;
}

export const RiskProfileView: React.FC<RiskProfileViewProps> = ({
  quizStep,
  quizQuestions,
  onSelectOption,
  currentRiskLevel,
  currentRiskScore
}) => {
  const currentQ = quizQuestions[quizStep];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      {/* Left side: Quiz Card */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 font-heading">
                Risk Calibration Questionnaire
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Calibrate your investment strategy and drawdown threshold.
              </p>
            </div>

            <span className="text-xs font-bold text-violet-700 bg-violet-50 border border-violet-200 px-3 py-1 rounded-full">
              Question {quizStep + 1} of {quizQuestions.length}
            </span>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-bold text-slate-800 mb-4">
              {currentQ.question}
            </h3>

            <div className="flex flex-col gap-3">
              {currentQ.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => onSelectOption(opt.score)}
                  className="w-full text-left p-4 rounded-xl border border-slate-200/80 hover:border-violet-500/50 bg-slate-50/60 hover:bg-violet-50/40 transition-all duration-200 flex items-center justify-between group cursor-pointer"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-bold text-slate-900 group-hover:text-violet-700 transition">
                      {opt.title}
                    </span>
                    <span className="text-xs text-slate-500 leading-snug">
                      {opt.desc}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-violet-600 group-hover:translate-x-0.5 transition" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-8 pt-4 border-t border-slate-100">
          <div className="flex justify-between text-xs text-slate-500 font-medium mb-1.5">
            <span>Assessment Progress</span>
            <span>{Math.round(((quizStep + 1) / quizQuestions.length) * 100)}%</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-violet-600 to-indigo-600 h-full transition-all duration-300"
              style={{ width: `${((quizStep + 1) / quizQuestions.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Right side: Current Profile Status */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 font-heading pb-3 border-b border-slate-100">
            Active Calibrated Strategy
          </h3>

          <div className="mt-6 flex flex-col items-center text-center p-6 rounded-2xl bg-gradient-to-b from-violet-50/50 to-slate-50 border border-violet-100">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white font-black text-2xl flex items-center justify-center shadow-lg shadow-violet-500/20 mb-3">
              {currentRiskScore}
            </div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Calculated Score
            </span>
            <h4 className="text-xl font-extrabold text-slate-900 uppercase font-heading tracking-wider mt-1">
              {currentRiskLevel}
            </h4>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Your strategy targets balanced long-term compounding with equities overweighting (45-65%).
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-500 space-y-2">
          <div className="flex justify-between">
            <span>Equities Target:</span>
            <strong className="text-slate-800">45.0%</strong>
          </div>
          <div className="flex justify-between">
            <span>Bonds Target:</span>
            <strong className="text-slate-800">30.0%</strong>
          </div>
          <div className="flex justify-between">
            <span>Max Drawdown Limit:</span>
            <strong className="text-slate-800">18.5%</strong>
          </div>
        </div>
      </div>
    </div>
  );
};


// ----------------------------------------------------
// 3. OPTIMIZER TAB VIEW
// ----------------------------------------------------
interface OptimizerViewProps {
  simAssets: Record<string, any>;
  onSliderChange: (key: string, val: number) => void;
  onExecuteRebalance: () => void;
  onReset: () => void;
  onApplyThematic: (theme: string) => void;
  activeModel: string;
  isRebalancing: boolean;
  simSum: number;
}

export const OptimizerView: React.FC<OptimizerViewProps> = ({
  simAssets,
  onSliderChange,
  onExecuteRebalance,
  onReset,
  onApplyThematic,
  activeModel,
  isRebalancing,
  simSum
}) => {
  const themes = ['standard', 'esg', 'dividend', 'tech', 'defensive'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      {/* Left 2 Cols: Sliders & Controls */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 font-heading">
                Thematic Model Rebalancer
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Simulate asset weights and execute cost-basis rebalancing.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${
                simSum === 100 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}>
                Total Weight: {simSum}%
              </span>
            </div>
          </div>

          {/* Theme Selector Chips */}
          <div className="mt-5">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">
              Thematic Allocation Templates
            </span>
            <div className="flex items-center gap-2 flex-wrap">
              {themes.map((t) => (
                <button
                  key={t}
                  onClick={() => onApplyThematic(t)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition cursor-pointer border ${
                    activeModel === t
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Sliders Grid */}
          <div className="mt-6 flex flex-col gap-4">
            {Object.entries(simAssets).map(([key, asset]: [string, any]) => (
              <div key={key} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col gap-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: asset.color }} />
                    <span>{asset.name} ({asset.ticker})</span>
                  </div>
                  <span className="font-heading font-black text-slate-900">{asset.currentPct}%</span>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={asset.currentPct}
                  onChange={(e) => onSliderChange(key, parseFloat(e.target.value))}
                  className="w-full accent-violet-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
          <button
            onClick={onReset}
            className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 font-bold text-xs transition cursor-pointer"
          >
            Reset Sliders
          </button>

          <button
            onClick={onExecuteRebalance}
            disabled={isRebalancing}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-violet-500/20 transition cursor-pointer flex items-center gap-2"
          >
            {isRebalancing ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin" /> Rebalancing Lots...
              </>
            ) : (
              <>
                <Sliders className="w-4 h-4" /> Execute Rebalance Orders
              </>
            )}
          </button>
        </div>
      </div>

      {/* Right Side Summary */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 font-heading pb-3 border-b border-slate-100">
            Optimization Metrics
          </h3>

          <div className="mt-5 space-y-4">
            <div className="p-4 rounded-xl bg-violet-50/60 border border-violet-100 flex flex-col gap-1">
              <span className="text-[10px] font-bold text-violet-600 uppercase">Target Model</span>
              <span className="text-sm font-black text-slate-900 capitalize">{activeModel} Theme</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col gap-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Estimated Tax Impact</span>
              <span className="text-sm font-black text-emerald-600">$0.00 (Tax Loss Offset)</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/70 flex flex-col gap-1">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Optimization Index</span>
              <span className="text-sm font-black text-slate-900">98.4% Efficiency</span>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-slate-400 mt-6 leading-relaxed">
          Rebalancing transactions automatically match long-term capital tax lots to minimize overall capital gains realization.
        </p>
      </div>
    </div>
  );
};


// ----------------------------------------------------
// 4. GOAL PLANNER TAB VIEW
// ----------------------------------------------------
interface GoalPlannerViewProps {
  goalTarget: number;
  setGoalTarget: (val: number) => void;
  goalYears: number;
  setGoalYears: (val: number) => void;
  goalMonthly: number;
  setGoalMonthly: (val: number) => void;
  goalCurrent: number;
  setGoalCurrent: (val: number) => void;
  onApply: () => void;
  goalsChartData: any;
  goalsChartOptions: any;
}

export const GoalPlannerView: React.FC<GoalPlannerViewProps> = ({
  goalTarget,
  setGoalTarget,
  goalYears,
  setGoalYears,
  goalMonthly,
  setGoalMonthly,
  goalCurrent,
  setGoalCurrent,
  onApply,
  goalsChartData,
  goalsChartOptions
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
      {/* Left 2 Cols: Projection Chart */}
      <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 font-heading">
                Financial Target Accumulator
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Project capital growth trajectories against financial targets.
              </p>
            </div>

            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              Optimized 7.5% CAGR Target
            </span>
          </div>

          <div className="w-full h-[320px] mt-4">
            <Line data={goalsChartData} options={goalsChartOptions} />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Target Threshold: <strong className="text-slate-900">${goalTarget.toLocaleString()}</strong></span>
          <span>Time Horizon: <strong className="text-slate-900">{goalYears} Years</strong></span>
        </div>
      </div>

      {/* Right Col: Goal Inputs */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 font-heading pb-3 border-b border-slate-100">
            Accumulation Inputs
          </h3>

          <div className="mt-5 space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Target Net Worth ($)
              </label>
              <input
                type="number"
                value={goalTarget}
                onChange={(e) => setGoalTarget(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-100 text-xs font-bold text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Time Horizon (Years)
              </label>
              <input
                type="number"
                value={goalYears}
                onChange={(e) => setGoalYears(parseInt(e.target.value) || 1)}
                className="w-full bg-slate-100 text-xs font-bold text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Monthly Contribution ($)
              </label>
              <input
                type="number"
                value={goalMonthly}
                onChange={(e) => setGoalMonthly(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-100 text-xs font-bold text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-violet-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Initial Capital ($)
              </label>
              <input
                type="number"
                value={goalCurrent}
                onChange={(e) => setGoalCurrent(parseFloat(e.target.value) || 0)}
                className="w-full bg-slate-100 text-xs font-bold text-slate-900 px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:border-violet-500"
              />
            </div>
          </div>
        </div>

        <button
          onClick={onApply}
          className="w-full mt-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md transition cursor-pointer"
        >
          Update Accumulation Curve
        </button>
      </div>
    </div>
  );
};


// ----------------------------------------------------
// 5. MARKET TRENDS TAB VIEW
// ----------------------------------------------------
interface MarketTrendsViewProps {
  tickerStocks: Array<{ symbol: string; price: number; change: number; isUp: boolean }>;
  econNews: Array<{ title: string; desc: string; time: string; impact: string; value: string }>;
}

export const MarketTrendsView: React.FC<MarketTrendsViewProps> = ({ tickerStocks, econNews }) => {
  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* Ticker Bar */}
      <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-md flex items-center gap-6 overflow-x-auto">
        <span className="text-xs font-bold text-violet-400 uppercase tracking-widest flex-shrink-0 flex items-center gap-1.5">
          <TrendingUp className="w-4 h-4 text-emerald-400" /> Live Ticker
        </span>
        <div className="flex items-center gap-6">
          {tickerStocks.map((stock, i) => (
            <div key={i} className="flex items-center gap-2 text-xs flex-shrink-0">
              <span className="font-bold text-slate-200">{stock.symbol}</span>
              <span className="font-mono text-slate-400">${stock.price}</span>
              <span className={`font-bold text-[11px] ${stock.isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                {stock.isUp ? '+' : ''}{stock.change}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* News Intelligence Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {econNews.map((news, idx) => (
          <div key={idx} className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold text-slate-400">{news.time}</span>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-violet-50 text-violet-700 border border-violet-200">
                  {news.value}
                </span>
              </div>
              <h4 className="text-sm font-bold text-slate-900 mb-2">{news.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{news.desc}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-violet-600">
              <span>Read Full Analysis</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
