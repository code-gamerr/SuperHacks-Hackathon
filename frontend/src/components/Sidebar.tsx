"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Menu, LogIn, UserPlus, LayoutDashboard, FileText, HelpCircle, BookOpen } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const handleLogin = () => {
    router.push("/dashboard");
  };

  const handleSignup = () => {
    router.push("/dashboard");
  };

  const handleClients = () => {
    router.push("/clients");
  };

  const handleBudgets = () => {
    router.push("/budgets");
  };

  const handleForecast = () => {
    router.push("/forecast");
  };

  const _handleReports = () => {
    router.push("/reports");
  };

  return (
    <>
      {/* Circle Expansion Effect */}
      <motion.div
        initial={false}
        animate={{
          scale: isOpen ? 100 : 0,
          opacity: isOpen ? 0.05 : 0,
        }}
        transition={{
          duration: 0.6,
          ease: [0.4, 0, 0.2, 1],
        }}
        className="fixed left-8 top-8 w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 pointer-events-none"
        style={{
          transformOrigin: "center center",
          zIndex: 40,
        }}
      />

      {/* Sidebar Container */}
      <motion.aside
        initial={false}
        animate={{
          width: isOpen ? 240 : 48,
          height: isOpen ? "auto" : 48,
          borderRadius: isOpen ? 12 : 24,
          backgroundColor: isOpen ? "rgba(0, 0, 0, 0)" : "rgba(37, 99, 235, 0.2)",
        }}
        transition={{
          duration: 0.4,
          ease: [0.4, 0, 0.2, 1],
          backgroundColor: {
            duration: 0.3,
            delay: isOpen ? 0.2 : 0,
          },
        }}
        onMouseEnter={() => setIsOpen(true)}
        onMouseLeave={() => setIsOpen(false)}
        className="fixed left-4 top-4 z-50 border border-white/10 overflow-hidden cursor-pointer shadow-2xl"
        style={{
          transformOrigin: "top left",
          backdropFilter: isOpen ? "none" : "blur(16px)",
          maxHeight: isOpen ? "calc(100vh - 32px)" : "48px",
        }}
      >
      {/* Menu Icon Button - Only visible when closed */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center w-full h-full"
          >
            <Menu className="w-6 h-6 text-white" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar Content - Only visible when open */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
            className="flex h-full flex-col justify-center items-center gap-3 p-8"
          >
          {/* Login Button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={handleLogin}
            className="group relative flex items-center justify-center gap-3 w-full rounded-lg px-6 py-3 text-white transition-all bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg hover:shadow-xl hover:scale-105"
            whileHover={{ y: -2 }}
          >
            <LogIn className="h-5 w-5" />
            <span className="text-base font-semibold">Login</span>
          </motion.button>

          {/* Signup Button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            onClick={handleSignup}
            className="group relative flex items-center justify-center gap-3 w-full rounded-lg px-6 py-3 text-white transition-all bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl hover:scale-105"
            whileHover={{ y: -2 }}
          >
            <UserPlus className="h-5 w-5" />
            <span className="text-base font-semibold">Sign Up</span>
          </motion.button>

          {/* Divider */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: 0.4 }}
            className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent my-2"
          />

          {/* Dashboard */}
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.45 }}
            onClick={handleLogin}
            className="flex items-center gap-3 w-full rounded-lg px-4 py-2.5 text-white/80 hover:text-white transition-all hover:bg-white/10 backdrop-blur-sm"
            whileHover={{ x: 4 }}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span className="text-sm font-medium">Dashboard</span>
          </motion.button>

          {/* Clients */}
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            onClick={handleClients}
            className="flex items-center gap-3 w-full rounded-lg px-4 py-2.5 text-white/80 hover:text-white transition-all hover:bg-white/10 backdrop-blur-sm"
            whileHover={{ x: 4 }}
          >
            <FileText className="h-5 w-5" />
            <span className="text-sm font-medium">Clients</span>
          </motion.button>

          {/* Budgets */}
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.55 }}
            onClick={handleBudgets}
            className="flex items-center gap-3 w-full rounded-lg px-4 py-2.5 text-white/80 hover:text-white transition-all hover:bg-white/10 backdrop-blur-sm"
            whileHover={{ x: 4 }}
          >
            <HelpCircle className="h-5 w-5" />
            <span className="text-sm font-medium">Budgets</span>
          </motion.button>

          {/* Forecast */}
          <motion.button
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            onClick={handleForecast}
            className="flex items-center gap-3 w-full rounded-lg px-4 py-2.5 text-white/80 hover:text-white transition-all hover:bg-white/10 backdrop-blur-sm"
            whileHover={{ x: 4 }}
          >
            <BookOpen className="h-5 w-5" />
            <span className="text-sm font-medium">Forecast</span>
          </motion.button>

          {/* Divider */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: 0.65 }}
            className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent my-2"
          />

          {/* Branding */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="text-center mt-2"
          >
            <h3 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              ProfitPilot
            </h3>
            <p className="text-xs text-slate-500 mt-1">AI-Driven Dashboard</p>
          </motion.div>
        </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
    </>
  );
}
