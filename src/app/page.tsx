'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    if (!supabase) {
      router.push('/login');
      return;
    }

    supabase.auth.getSession().then((res: any) => {
      const session = res?.data?.session;
      if (session) {
        router.push('/dashboard');
      } else {
        router.push('/login');
      }
    });
  }, [router]);

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-[#050816] text-[#F8FAFC]">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-violet-500 border-t-transparent"></div>
        <p className="text-sm font-semibold tracking-wide text-gray-400 uppercase">Authorizing Session...</p>
      </div>
    </div>
  );
}
