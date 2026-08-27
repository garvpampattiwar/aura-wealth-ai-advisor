'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { Header } from '@/components/dashboard/Header';
import { ReportsView } from '@/components/dashboard/ReportsView';

export default function ReportsPage() {
  const router = useRouter();
  const [sessionUser, setSessionUser] = useState<any>(null);
  const [userName, setUserName] = useState('Alex Vance');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'info', text: 'Executive audit reports ready for export.', time: 'Just now', read: false }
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
        activeTab="reports"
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
          onExportReport={() => {}}
        />
        <main className="flex-grow overflow-y-auto p-8 space-y-6">
          <ReportsView />
        </main>
      </div>
    </div>
  );
}
