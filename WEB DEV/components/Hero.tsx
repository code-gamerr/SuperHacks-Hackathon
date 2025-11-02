"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "./ui/Button";

export default function Hero() {
  const handleLaunchDashboard = () => {
    alert("🚀 Launching Dashboard...\n\nYou will be redirected to the ProfitPilot dashboard.\nPlease login or sign up to continue.");
  };

  const handleLearnMore = () => {
    // Smooth scroll to features section
    const featuresSection = document.querySelector('#features');
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      alert("Learn More:\n\n✨ AI-powered profitability analysis\n📊 Real-time client monitoring\n💡 Smart financial recommendations\n📈 Growth insights and forecasting");
    }
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-8 sm:pt-16 overflow-hidden w-full max-w-full">
      {/* Grid background */}
      <div className="absolute inset-0 grid-glow opacity-30" />

      <div className="relative z-10 w-full max-w-6xl mx-auto text-center px-2">
        {/* AWS Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-2 mb-8 rounded-full glass-effect border border-blue-500/30"
        >
          <Sparkles className="w-4 h-4 text-blue-400" />
          <span className="text-sm font-medium text-blue-400">
            AI Powered by AWS SageMaker
          </span>
        </motion.div>

        {/* Main Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 px-2"
        >
          <span className="text-gradient">ProfitPilot</span>
          <br />
          <span className="text-white">
            Your AI-Driven
            <br className="md:hidden" /> Profitability Dashboard
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-base sm:text-lg md:text-xl text-slate-400 mb-8 sm:mb-12 max-w-3xl mx-auto px-4"
        >
          Unified dashboard for Managed Service Providers to analyze client
          profitability, monitor budgets, optimize software usage, and receive
          AI-driven financial growth recommendations.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row gap-4 justify-center items-center flex-wrap px-4"
        >
          <Button size="lg" className="group" onClick={handleLaunchDashboard}>
            Launch Dashboard
            <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Button>
          <Button size="lg" variant="outline" onClick={handleLearnMore}>
            Learn More
          </Button>
        </motion.div>

        {/* Dashboard Preview Mockup */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="mt-12 sm:mt-20 relative w-full max-w-5xl mx-auto"
        >
          {/* Glow effect */}
          <div className="absolute inset-0 bg-gradient-to-t from-blue-600/20 via-purple-600/10 to-transparent blur-3xl" />
          
          {/* Mockup container */}
          <div className="relative glass-effect rounded-xl sm:rounded-2xl p-2 sm:p-4 border-2 border-blue-500/30 overflow-hidden">
            {/* Fake browser header */}
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-white/10">
              <div className="flex gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
              </div>
              <div className="flex-1 mx-4">
                <div className="h-6 bg-white/5 rounded px-3 flex items-center">
                  <span className="text-xs text-slate-500">
                    profitpilot.app/dashboard
                  </span>
                </div>
              </div>
            </div>

            {/* Dashboard content placeholder */}
            <div className="bg-gradient-to-br from-slate-900 via-blue-900/50 to-purple-900/50 rounded-lg relative overflow-hidden">
              {/* Grid pattern */}
              <div className="absolute inset-0 grid-glow opacity-20" />
              
              {/* Stats cards */}
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 p-4 sm:p-6 w-full">
                {[
                  { label: "Revenue", value: "$1.2M", change: "+12%" },
                  { label: "Clients", value: "348", change: "+8%" },
                  { label: "Profit Margin", value: "34%", change: "+5%" },
                  { label: "Active Projects", value: "127", change: "+15%" },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.8 + i * 0.1 }}
                    className="glass-effect p-3 sm:p-4 rounded-lg"
                  >
                    <p className="text-xs text-slate-400 mb-1">{stat.label}</p>
                    <p className="text-xl sm:text-2xl font-bold text-white mb-1">
                      {stat.value}
                    </p>
                    <p className="text-xs text-green-400">{stat.change}</p>
                  </motion.div>
                ))}
              </div>

              {/* Charts Section */}
              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 sm:p-6 w-full">
                {/* Revenue Chart */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2 }}
                  className="glass-effect p-4 rounded-lg"
                >
                  <h3 className="text-sm font-semibold text-white mb-3">Revenue Trend</h3>
                  <div className="relative h-32 flex items-end justify-between gap-2">
                    {[65, 45, 75, 55, 85, 70, 90, 80, 95, 85, 100, 92].map((height, i) => (
                      <motion.div
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ delay: 1.3 + i * 0.05, duration: 0.3 }}
                        className="flex-1 bg-gradient-to-t from-blue-600 to-blue-400 rounded-t opacity-80 hover:opacity-100 transition-opacity"
                      />
                    ))}
                  </div>
                  <div className="flex justify-between mt-2 text-xs text-slate-400">
                    <span>Jan</span>
                    <span>Dec</span>
                  </div>
                </motion.div>

                {/* Profit Chart */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.4 }}
                  className="glass-effect p-4 rounded-lg"
                >
                  <h3 className="text-sm font-semibold text-white mb-3">Profit Analysis</h3>
                  <div className="relative h-32 flex items-end justify-between gap-2">
                    {[55, 60, 58, 70, 65, 78, 75, 85, 82, 90, 88, 95].map((height, i) => (
                      <motion.div
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${height}%` }}
                        transition={{ delay: 1.5 + i * 0.05, duration: 0.3 }}
                        className="flex-1 bg-gradient-to-t from-purple-600 to-pink-400 rounded-t opacity-80 hover:opacity-100 transition-opacity"
                      />
                    ))}
                  </div>
                  <div className="flex justify-between mt-2 text-xs text-slate-400">
                    <span>Jan</span>
                    <span>Dec</span>
                  </div>
                </motion.div>

                {/* Circular Progress - Client Satisfaction */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.6 }}
                  className="glass-effect p-4 rounded-lg flex flex-col items-center justify-center"
                >
                  <h3 className="text-sm font-semibold text-white mb-4 self-start">Client Satisfaction</h3>
                  <div className="relative w-24 h-24">
                    <svg className="transform -rotate-90 w-24 h-24">
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        className="text-slate-700"
                      />
                      <motion.circle
                        cx="48"
                        cy="48"
                        r="40"
                        stroke="currentColor"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={251.2}
                        initial={{ strokeDashoffset: 251.2 }}
                        animate={{ strokeDashoffset: 251.2 * (1 - 0.94) }}
                        transition={{ delay: 1.7, duration: 1, ease: "easeOut" }}
                        className="text-green-500"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-2xl font-bold text-white">94%</span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400 mt-2">Excellent Rating</p>
                </motion.div>

                {/* Activity Feed */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1.8 }}
                  className="glass-effect p-4 rounded-lg"
                >
                  <h3 className="text-sm font-semibold text-white mb-3">Recent Activity</h3>
                  <div className="space-y-2">
                    {[
                      { text: "New client onboarded", time: "2m ago", color: "bg-green-500" },
                      { text: "Invoice #2847 paid", time: "15m ago", color: "bg-blue-500" },
                      { text: "Project completed", time: "1h ago", color: "bg-purple-500" },
                      { text: "Team meeting scheduled", time: "2h ago", color: "bg-orange-500" },
                    ].map((activity, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 1.9 + i * 0.1 }}
                        className="flex items-center gap-3"
                      >
                        <div className={`w-2 h-2 rounded-full ${activity.color}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs text-white truncate">{activity.text}</p>
                          <p className="text-xs text-slate-500">{activity.time}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
