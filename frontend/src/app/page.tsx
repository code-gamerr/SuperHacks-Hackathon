"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import Footer from "@/components/Footer";
import ParticleBackground from "@/components/ParticleBackground";
import Loader from "@/components/Loader";
import Sidebar from "@/components/Sidebar";
import "../lib/amplify-config";

export default function Home() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Show loader for 2.5 seconds
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence mode="wait">
      {loading ? (
        <Loader key="loader" />
      ) : (
        <motion.div
          key="content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 overflow-hidden"
        >
          <ParticleBackground />
          <Sidebar />
          
          {/* Main Content */}
          <main className="relative z-10">
            <Hero />
            <Features />
          </main>
          
          <Footer />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
