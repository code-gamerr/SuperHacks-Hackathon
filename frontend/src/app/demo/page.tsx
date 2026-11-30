'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDemoMode } from '@/contexts/DemoContext';

export default function DemoPage() {
  const router = useRouter();
  const { enableDemoMode } = useDemoMode();

  useEffect(() => {
    enableDemoMode();
    router.push('/dashboard');
  }, [enableDemoMode, router]);

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto"></div>
        <p className="text-slate-300 mt-4">Entering demo mode...</p>
      </div>
    </div>
  );
}
