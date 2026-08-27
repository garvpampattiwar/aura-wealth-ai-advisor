'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { Header } from '@/components/dashboard/Header';
import { MarketTrendsView } from '@/components/dashboard/MarketTrendsView';

export default function MarketTrendsPage() {
  const router = useRouter();
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [userName, setUserName] = useState('Alex Vance');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'info', text: 'Market feed synced successfully.', time: 'Just now', read: false }
  ]);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then((res: any) => {
      const session = res?.data?.session;
      if (session) {
        setSessionUser(session.user);
        if (session.user?.user_metadata?.full_name) {
          setUserName(session.user.user_metadata.full_name);
        }
      } else {
        router.push('/login');
      }
    });
  }, [router]);

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    router.push('/login');
  };

  return (
    <div className="h-screen w-screen flex bg-[#F7F8FC] text-slate-900 font-sans overflow-hidden">
      <Sidebar
        activeTab="market"
        setActiveTab={() => {}}
        userName={userName}
        userTier="PRIVATE CLIENT"
        onLogout={handleLogout}
      />
      <div className="flex-grow h-screen flex flex-col overflow-hidden">
        <Header
          userName={userName}
          notifications={notifications}
          notifOpen={notifOpen}
          setNotifOpen={setNotifOpen}
          onMarkRead={(id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))}
          onClearNotifs={() => setNotifications([])}
          onExportReport={() => router.push('/reports')}
        />
        <main className="flex-grow overflow-y-auto p-8 space-y-6">
          <MarketTrendsView />
        </main>
      </div>
    </div>
  );
}
