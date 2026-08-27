'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { Header } from '@/components/dashboard/Header';
import { RiskProfileView } from '@/components/dashboard/TabViews';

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

export default function RiskProfilePage() {
  const router = useRouter();
  const [userName, setUserName] = useState('Alex Vance');
  const [quizStep, setQuizStep] = useState(0);
  const [riskScore, setRiskScore] = useState(55);
  const [riskLevel, setRiskLevel] = useState('moderate');

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then((res: any) => {
      const session = res?.data?.session;
      if (session) {
        if (session.user?.user_metadata?.full_name) {
          setUserName(session.user.user_metadata.full_name);
        }
      } else {
        router.push('/login');
      }
    });
  }, [router]);

  const handleSelectQuizOption = (score: number) => {
    if (quizStep < quizQuestions.length - 1) {
      setQuizStep(quizStep + 1);
    } else {
      setRiskScore(score * 4);
      setRiskLevel(score >= 20 ? 'aggressive' : score >= 10 ? 'moderate' : 'conservative');
      setQuizStep(0);
      router.push('/dashboard');
    }
  };

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <div className="h-screen w-screen flex bg-[#F7F8FC] text-slate-900 font-sans overflow-hidden">
      <Sidebar activeTab="risk" setActiveTab={() => {}} userName={userName} userTier="PRIVATE CLIENT" onLogout={handleLogout} />
      <div className="flex-grow h-screen flex flex-col overflow-hidden">
        <Header userName={userName} notifications={[]} notifOpen={false} setNotifOpen={() => {}} onMarkRead={() => {}} onClearNotifs={() => {}} onExportReport={() => router.push('/reports')} />
        <main className="flex-grow overflow-y-auto p-8 space-y-6">
          <RiskProfileView quizStep={quizStep} quizQuestions={quizQuestions} onSelectOption={handleSelectQuizOption} currentRiskLevel={riskLevel} currentRiskScore={riskScore} />
        </main>
      </div>
    </div>
  );
}
