'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Sidebar } from '@/components/dashboard/Sidebar';
import { Header } from '@/components/dashboard/Header';
import { AiAdvisorView } from '@/components/dashboard/TabViews';

export default function AiAdvisorPage() {
  const router = useRouter();
  const [userName, setUserName] = useState('Alex Vance');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'advisor'; text: string; time: string }>>([
    { sender: 'advisor', text: "Welcome to your AI wealth portal, Alex. I am Aria, your private investment advisor. How can I help you optimize your wealth today?", time: '7:15 PM' }
  ]);
  const [chatTyping, setChatTyping] = useState(false);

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

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    router.push('/login');
  };

  const handleSend = () => {
    if (!chatInput.trim()) return;
    const userMsg = { sender: 'user' as const, text: chatInput.trim(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setChatTyping(true);
    setTimeout(() => {
      setChatTyping(false);
      setChatMessages((prev) => [...prev, { sender: 'advisor', text: 'I am analyzing your portfolio metrics. Rebalancing helps lock in gains while preserving index tracking.', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    }, 1200);
  };

  return (
    <div className="h-screen w-screen flex bg-[#F7F8FC] text-slate-900 font-sans overflow-hidden">
      <Sidebar activeTab="advisor" setActiveTab={() => {}} userName={userName} userTier="PRIVATE CLIENT" onLogout={handleLogout} />
      <div className="flex-grow h-screen flex flex-col overflow-hidden">
        <Header userName={userName} notifications={notifications} notifOpen={notifOpen} setNotifOpen={setNotifOpen} onMarkRead={() => {}} onClearNotifs={() => {}} onExportReport={() => router.push('/reports')} />
        <main className="flex-grow overflow-y-auto p-8 space-y-6">
          <AiAdvisorView chatMessages={chatMessages} chatInput={chatInput} setChatInput={setChatInput} onSend={handleSend} chatTyping={chatTyping} userName={userName} />
        </main>
      </div>
    </div>
  );
}
