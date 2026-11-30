'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';

interface DemoContextType {
  isDemoMode: boolean;
  enableDemoMode: () => void;
  disableDemoMode: () => void;
  demoUser: {
    email: string;
    name: string;
    company: string;
  } | null;
}

const DemoContext = createContext<DemoContextType>({
  isDemoMode: false,
  enableDemoMode: () => {},
  disableDemoMode: () => {},
  demoUser: null,
});

export const useDemoMode = () => useContext(DemoContext);

interface DemoProviderProps {
  children: ReactNode;
}

export function DemoProvider({ children }: DemoProviderProps) {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const demoMode = localStorage.getItem('demo_mode') === 'true';
    setIsDemoMode(demoMode);
  }, []);

  const enableDemoMode = () => {
    setIsDemoMode(true);
    localStorage.setItem('demo_mode', 'true');
  };

  const disableDemoMode = () => {
    setIsDemoMode(false);
    localStorage.removeItem('demo_mode');
    router.push('/');
  };

  const demoUser = isDemoMode
    ? {
        email: 'demo@profitpilot.com',
        name: 'Demo User',
        company: 'Demo MSP Company',
      }
    : null;

  return (
    <DemoContext.Provider value={{ isDemoMode, enableDemoMode, disableDemoMode, demoUser }}>
      {children}
    </DemoContext.Provider>
  );
}
