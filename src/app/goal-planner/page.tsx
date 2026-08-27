'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { Header } from '@/components/dashboard/Header';
import { GoalPlannerView } from '@/components/dashboard/TabViews';

export default function GoalPlannerPage() {
  const router = useRouter();
  const [userName, setUserName] = useState('Alex Vance');
  const [goalTarget, setGoalTarget] = useState(1000000);
  const [goalYears, setGoalYears] = useState(15);
  const [goalMonthly, setGoalMonthly] = useState(2000);
  const [goalCurrent, setGoalCurrent] = useState(325480);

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

  const goalsProjections = useMemo(() => {
    let sVal = goalCurrent;
    let oVal = goalCurrent;
    const sData = [sVal];
    const oData = [oVal];

    for (let i = 1; i <= goalYears; i++) {
      sVal = sVal * 1.045 + goalMonthly * 12;
      oVal = oVal * 1.075 + goalMonthly * 12;
      sData.push(Math.round(sVal));
      oData.push(Math.round(oVal));
    }

    return {
      labels: Array.from({ length: goalYears + 1 }, (_, i) => `Yr ${i}`),
      datasets: [
        { label: 'Optimized Yield (7.5%)', data: oData, borderColor: '#0284C7', borderWidth: 2, borderDash: [5, 5], fill: true, backgroundColor: 'rgba(2, 132, 199, 0.05)', pointRadius: 0 },
        { label: 'Regular Savings (4.5%)', data: sData, borderColor: '#7C3AED', borderWidth: 2, fill: false, pointRadius: 0 },
        { label: 'Goal Target Threshold', data: Array(goalYears + 1).fill(goalTarget), borderColor: '#EF4444', borderWidth: 1.5, borderDash: [8, 8], fill: false, pointRadius: 0 }
      ]
    };
  }, [goalCurrent, goalYears, goalMonthly, goalTarget]);

  const goalsChartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#64748B', font: { size: 10 } } },
      y: { grid: { color: 'rgba(15, 23, 42, 0.04)' }, ticks: { color: '#64748B', font: { size: 10 }, callback: (val: any) => `$${(val / 1000).toFixed(0)}k` } }
    }
  }), []);

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <div className="h-screen w-screen flex bg-[#F7F8FC] text-slate-900 font-sans overflow-hidden">
      <Sidebar activeTab="goals" setActiveTab={() => {}} userName={userName} userTier="PRIVATE CLIENT" onLogout={handleLogout} />
      <div className="flex-grow h-screen flex flex-col overflow-hidden">
        <Header userName={userName} notifications={[]} notifOpen={false} setNotifOpen={() => {}} onMarkRead={() => {}} onClearNotifs={() => {}} onExportReport={() => router.push('/reports')} />
        <main className="flex-grow overflow-y-auto p-8 space-y-6">
          <GoalPlannerView
            goalTarget={goalTarget}
            setGoalTarget={setGoalTarget}
            goalYears={goalYears}
            setGoalYears={setGoalYears}
            goalMonthly={goalMonthly}
            setGoalMonthly={setGoalMonthly}
            goalCurrent={goalCurrent}
            setGoalCurrent={setGoalCurrent}
            onApply={() => {}}
            goalsChartData={goalsProjections}
            goalsChartOptions={goalsChartOptions}
          />
        </main>
      </div>
    </div>
  );
}
