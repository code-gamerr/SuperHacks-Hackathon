"use client";

import { motion } from "framer-motion";
import { Menu, LogIn, UserPlus, LayoutDashboard, FileText, HelpCircle, BookOpen } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();

  const handleLogin = () => {
    router.push("/login");
  };

  const handleSignup = () => {
    router.push("/signup");
  };

  const handleDemo = () => {
    router.push("/demo");
  };

  const handleDocs = () => {
    router.push("/documentation");
  };

  const handleSupport = () => {
    router.push("/support");
  };

  const handleAbout = () => {
    router.push("/about");
  };

  return (
    <>
      {/* Hover Button */}
      <motion.div
        className="fixed left-4 top-4 z-50"
        onMouseEnter={() => setIsOpen(true)}
      >
        <motion.button
          className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-lg border border-white/10 text-white hover:from-blue-600/30 hover:to-purple-600/30 transition-all"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        >
          <Menu className="w-6 h-6" />
        </motion.button>
      </motion.div>

      {/* Sidebar Panel */}
      <motion.aside
        initial={false}
        animate={{
          x: isOpen ? 0 : -240,
          opacity: isOpen ? 1 : 0,
        }}
        transition={{
          duration: 0.3,
          ease: "easeInOut",
        }}
        onMouseLeave={() => setIsOpen(false)}
        className="fixed left-0 top-0 z-40 h-screen w-60 bg-transparent backdrop-blur-sm"
      >
        <div className="flex h-full flex-col justify-center items-center gap-3 p-8">
          {/* Login Button */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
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
            transition={{ delay: 0.15 }}
            onClick={handleSignup}
            className="group relative flex items-center justify-center gap-3 w-full rounded-lg px-6 py-3 text-white transition-all bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl hover:scale-105"
            whileHover={{ y: -2 }}
          >
            <UserPlus className="h-5 w-5" />
            <span className="text-base font-semibold">Sign Up</span>
          </motion.button>

          {/* Divider */}
          <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent my-2" />

          {/* Demo Dashboard */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            onClick={handleDemo}
            className="flex items-center gap-3 w-full rounded-lg px-4 py-2.5 text-white/80 hover:text-white transition-all hover:bg-white/10 backdrop-blur-sm"
            whileHover={{ x: 4 }}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span className="text-sm font-medium">Try Demo</span>
          </motion.button>

          {/* Documentation */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            onClick={handleDocs}
            className="flex items-center gap-3 w-full rounded-lg px-4 py-2.5 text-white/80 hover:text-white transition-all hover:bg-white/10 backdrop-blur-sm"
            whileHover={{ x: 4 }}
          >
            <FileText className="h-5 w-5" />
            <span className="text-sm font-medium">Documentation</span>
          </motion.button>

          {/* Support */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            onClick={handleSupport}
            className="flex items-center gap-3 w-full rounded-lg px-4 py-2.5 text-white/80 hover:text-white transition-all hover:bg-white/10 backdrop-blur-sm"
            whileHover={{ x: 4 }}
          >
            <HelpCircle className="h-5 w-5" />
            <span className="text-sm font-medium">Support</span>
          </motion.button>

          {/* About */}
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            onClick={handleAbout}
            className="flex items-center gap-3 w-full rounded-lg px-4 py-2.5 text-white/80 hover:text-white transition-all hover:bg-white/10 backdrop-blur-sm"
            whileHover={{ x: 4 }}
          >
            <BookOpen className="h-5 w-5" />
            <span className="text-sm font-medium">About</span>
          </motion.button>

          {/* Divider */}
          <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent my-2" />

          {/* Branding */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-center"
          >
            <h3 className="text-lg font-bold text-gradient">ProfitPilot</h3>
            <p className="text-xs text-slate-500 mt-1">AI-Driven Dashboard</p>
          </motion.div>
        </div>
      </motion.aside>
    </>
  );
}
