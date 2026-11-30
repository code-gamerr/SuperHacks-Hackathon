'use client';

import { ReactNode, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  Wallet, 
  HardDrive, 
  TrendingUp, 
  Sparkles, 
  FileText, 
  LogOut,
  Menu
} from 'lucide-react';
import ParticleBackground from './ParticleBackground';

interface LayoutProps {
  children: ReactNode;
  user: unknown;
  signOut: () => void;
}

export default function Layout({ children, user, signOut }: LayoutProps) {
  const [bottomNavOpen, setBottomNavOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/clients', label: 'Clients', icon: Users },
    { href: '/budgets', label: 'Budgets', icon: Wallet },
    { href: '/software', label: 'Software', icon: HardDrive },
    { href: '/forecast', label: 'Forecast', icon: TrendingUp },
    { href: '/insights', label: 'AI Insights', icon: Sparkles },
    { href: '/reports', label: 'Reports', icon: FileText },
  ];

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 overflow-hidden">
      <ParticleBackground />
      
      <div className="relative z-10 min-h-screen">
        {/* Main Content */}
        <main className="w-full overflow-auto">
          <div className="p-8">
            {children}
          </div>
        </main>
      </div>

      {/* Bottom Floating Navigation */}
      <>
        {/* Circle Expansion Effect */}
        <motion.div
          initial={false}
          animate={{
            scale: bottomNavOpen ? 150 : 0,
            opacity: bottomNavOpen ? 0.05 : 0,
          }}
          transition={{
            duration: 0.6,
            ease: [0.4, 0, 0.2, 1],
          }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 pointer-events-none"
          style={{
            transformOrigin: "center center",
            zIndex: 40,
          }}
        />

        {/* Bottom Nav Container */}
        <motion.div
          initial={false}
          animate={{
            width: bottomNavOpen ? 600 : 64,
            height: bottomNavOpen ? "auto" : 64,
            borderRadius: bottomNavOpen ? 16 : 32,
            backgroundColor: bottomNavOpen ? "rgba(15, 23, 42, 0.95)" : "rgba(37, 99, 235, 0.3)",
          }}
          transition={{
            duration: 0.4,
            ease: [0.4, 0, 0.2, 1],
            backgroundColor: {
              duration: 0.3,
              delay: bottomNavOpen ? 0.2 : 0,
            },
          }}
          onMouseEnter={() => setBottomNavOpen(true)}
          onMouseLeave={() => setBottomNavOpen(false)}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 border border-white/20 overflow-hidden cursor-pointer shadow-2xl"
          style={{
            transformOrigin: "center center",
            backdropFilter: "blur(16px)",
            maxHeight: bottomNavOpen ? "400px" : "64px",
          }}
        >
          {/* Menu Icon - Only visible when closed */}
          <AnimatePresence>
            {!bottomNavOpen && (
              <motion.div
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-center w-full h-full"
              >
                <Menu className="w-7 h-7 text-white" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Content - Only visible when open */}
          <AnimatePresence>
            {bottomNavOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="p-6"
              >
                <div className="mb-4">
                  <h3 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-1">
                    Quick Navigation
                  </h3>
                  <p className="text-xs text-slate-400">Access all features</p>
                </div>

                {/* Navigation Grid */}
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {navItems.map((item, index) => (
                    <Link key={item.href} href={item.href}>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ scale: 1.05, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl transition-all ${
                          pathname === item.href
                            ? 'bg-gradient-to-br from-blue-600/40 to-purple-600/40 border border-blue-500/50 text-white'
                            : 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-transparent'
                        }`}
                      >
                        <item.icon className="w-5 h-5" />
                        <span className="text-xs font-medium text-center">{item.label}</span>
                      </motion.div>
                    </Link>
                  ))}
                </div>

                {/* User Info & Sign Out */}
                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-500">Signed in as</div>
                    <div className="text-sm font-semibold text-white">
                      {(user as { username?: string })?.username || 
                       (user as { signInDetails?: { loginId?: string } })?.signInDetails?.loginId || 'User'}
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={signOut}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-600/20 to-pink-600/20 hover:from-red-600/30 hover:to-pink-600/30 text-white rounded-lg transition-all border border-red-500/30"
                  >
                    <LogOut className="w-4 h-4" />
                    <span className="text-sm">Sign Out</span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </>
    </div>
  );
}
