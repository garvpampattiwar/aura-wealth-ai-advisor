'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { Header } from '@/components/dashboard/Header';
import { OptimizerView } from '@/components/dashboard/TabViews';

export default function OptimizerPage() {
  const router = useRouter();
  const [userName, setUserName] = useState('Alex Vance');
  const [activeModel, setActiveModel] = useState('standard');
  const [isRebalancing, setIsRebalancing] = useState(false);
  const [simAssets, setSimAssets] = useState<Record<string, any>>({
    stocks: { name: 'US Equities', ticker: 'VTI', currentPct: 48.5, targetPct: 45, color: '#7C3AED' },
    bonds: { name: 'Fixed Income', ticker: 'BND', currentPct: 25.5, targetPct: 30, color: '#0284C7' },
    reits: { name: 'Real Estate', ticker: 'VNQ', currentPct: 13.0, targetPct: 12, color: '#10B981' },
    crypto: { name: 'Digital Assets', ticker: 'BTC/ETH', currentPct: 3.0, targetPct: 3, color: '#F59E0B' },
    cash: { name: 'Liquidity', ticker: 'USD Cash', currentPct: 10.0, targetPct: 10, color: '#64748B' }
  });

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

  const handleSliderChange = (key: string, val: number) => {
    setSimAssets((prev: any) => ({ ...prev, [key]: { ...prev[key], currentPct: val } }));
  };

  const getSimulatedSum = () => {
    return Object.values(simAssets).reduce((sum: number, a: any) => sum + a.currentPct, 0);
  };

  const executeRebalance = () => {
    setIsRebalancing(true);
    setTimeout(() => {
      setIsRebalancing(false);
      router.push('/dashboard');
    }, 1200);
  };

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <div className="h-screen w-screen flex bg-[#F7F8FC] text-slate-900 font-sans overflow-hidden">
      <Sidebar activeTab="optimizer" setActiveTab={() => {}} userName={userName} userTier="PRIVATE CLIENT" onLogout={handleLogout} />
      <div className="flex-grow h-screen flex flex-col overflow-hidden">
        <Header userName={userName} notifications={[]} notifOpen={false} setNotifOpen={() => {}} onMarkRead={() => {}} onClearNotifs={() => {}} onExportReport={() => router.push('/reports')} />
        <main className="flex-grow overflow-y-auto p-8 space-y-6">
          <OptimizerView
            simAssets={simAssets}
            onSliderChange={handleSliderChange}
            onExecuteRebalance={executeRebalance}
            onReset={() => {}}
            onApplyThematic={(t) => setActiveModel(t)}
            activeModel={activeModel}
            isRebalancing={isRebalancing}
            simSum={getSimulatedSum()}
          />
        </main>
      </div>
    </div>
  );
}
