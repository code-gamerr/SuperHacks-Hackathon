"use client";

import { motion } from "framer-motion";
import { ArrowLeft, TrendingUp, Users, DollarSign, Activity } from "lucide-react";
import Link from "next/link";

export default function DemoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950">
      {/* Background */}
      <div className="absolute inset-0 grid-glow opacity-20" />
      
      <div className="relative z-10 min-h-screen p-6">
        {/* Header */}
        <div className="max-w-7xl mx-auto mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6 group">
            <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
            <span>Back to Home</span>
          </Link>
          
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">ProfitPilot Dashboard</h1>
              <p className="text-slate-400">Demo Mode - Exploring Features</p>
            </div>
            <div className="px-4 py-2 bg-yellow-500/20 border border-yellow-500/30 rounded-lg">
              <span className="text-yellow-400 text-sm font-medium">🎮 Demo Mode</span>
            </div>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[
            { icon: DollarSign, label: "Total Revenue", value: "$125,430", change: "+12.5%", color: "blue" },
            { icon: Users, label: "Active Clients", value: "48", change: "+8", color: "purple" },
            { icon: TrendingUp, label: "Profit Margin", value: "34.2%", change: "+2.4%", color: "green" },
            { icon: Activity, label: "Active Projects", value: "23", change: "+5", color: "pink" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-effect p-6 rounded-xl border border-white/10 hover:border-white/20 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <stat.icon className={`h-10 w-10 text-${stat.color}-400`} />
                <span className="text-green-400 text-sm font-medium">{stat.change}</span>
              </div>
              <p className="text-slate-400 text-sm mb-1">{stat.label}</p>
              <p className="text-white text-3xl font-bold">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-effect p-6 rounded-xl border border-white/10"
          >
            <h3 className="text-xl font-bold text-white mb-4">Revenue Trend</h3>
            <div className="h-64 flex items-end justify-between gap-2">
              {[65, 75, 60, 85, 70, 90, 95, 80, 100, 90, 85, 110].map((height, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ delay: 0.5 + i * 0.05, duration: 0.5 }}
                  className="flex-1 bg-gradient-to-t from-blue-600 to-purple-600 rounded-t-lg hover:from-blue-500 hover:to-purple-500 transition-all cursor-pointer"
                  title={`Month ${i + 1}`}
                />
              ))}
            </div>
            <div className="flex justify-between mt-4 text-xs text-slate-500">
              <span>Jan</span>
              <span>Jun</span>
              <span>Dec</span>
            </div>
          </motion.div>

          {/* Client Distribution */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-effect p-6 rounded-xl border border-white/10"
          >
            <h3 className="text-xl font-bold text-white mb-4">Client Distribution</h3>
            <div className="space-y-4">
              {[
                { name: "Enterprise", value: 45, color: "blue" },
                { name: "Mid-Market", value: 30, color: "purple" },
                { name: "Small Business", value: 25, color: "pink" },
              ].map((segment, i) => (
                <div key={i}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-300">{segment.name}</span>
                    <span className="text-white font-medium">{segment.value}%</span>
                  </div>
                  <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${segment.value}%` }}
                      transition={{ delay: 0.6 + i * 0.1, duration: 0.8 }}
                      className={`h-full bg-gradient-to-r from-${segment.color}-600 to-${segment.color}-400 rounded-full`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="max-w-7xl mx-auto glass-effect p-6 rounded-xl border border-white/10"
        >
          <h3 className="text-xl font-bold text-white mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {[
              { action: "New client onboarded", client: "Acme Corp", time: "2 hours ago", status: "success" },
              { action: "Invoice sent", client: "TechStart Inc", time: "5 hours ago", status: "pending" },
              { action: "Project completed", client: "Global Solutions", time: "1 day ago", status: "success" },
              { action: "Payment received", client: "Innovation Labs", time: "2 days ago", status: "success" },
            ].map((activity, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.1 }}
                className="flex items-center justify-between p-4 bg-slate-900/30 rounded-lg hover:bg-slate-900/50 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${activity.status === 'success' ? 'bg-green-400' : 'bg-yellow-400'}`} />
                  <div>
                    <p className="text-white font-medium">{activity.action}</p>
                    <p className="text-slate-400 text-sm">{activity.client}</p>
                  </div>
                </div>
                <span className="text-slate-500 text-sm">{activity.time}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="max-w-7xl mx-auto mt-8 glass-effect p-8 rounded-xl border border-white/10 text-center"
        >
          <h3 className="text-2xl font-bold text-white mb-2">Like what you see?</h3>
          <p className="text-slate-400 mb-6">Sign up now to access the full ProfitPilot dashboard with real data</p>
          <div className="flex gap-4 justify-center">
            <Link href="/signup" className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-medium transition-all">
              Get Started
            </Link>
            <Link href="/" className="px-6 py-3 bg-slate-800/50 hover:bg-slate-800 text-white rounded-lg font-medium transition-all">
              Learn More
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
