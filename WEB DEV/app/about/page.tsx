"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Target, Users, Zap, Award, Globe, Heart, Lightbulb, TrendingUp } from "lucide-react";
import Link from "next/link";

export default function AboutPage() {
  const stats = [
    { value: "10K+", label: "Active Users", icon: Users },
    { value: "500K+", label: "Reports Generated", icon: TrendingUp },
    { value: "99.9%", label: "Uptime", icon: Zap },
    { value: "50+", label: "Integrations", icon: Globe }
  ];

  const values = [
    {
      icon: Target,
      title: "Mission-Driven",
      description: "Empowering MSPs to make data-driven decisions and maximize profitability through AI-powered insights.",
      color: "blue"
    },
    {
      icon: Lightbulb,
      title: "Innovation First",
      description: "Leveraging cutting-edge AWS AI technologies to deliver real-time analytics and predictive insights.",
      color: "purple"
    },
    {
      icon: Heart,
      title: "Customer Success",
      description: "Your success is our priority. We're committed to providing exceptional support and continuous improvement.",
      color: "pink"
    },
    {
      icon: Award,
      title: "Excellence",
      description: "Maintaining the highest standards in security, performance, and reliability for your business.",
      color: "green"
    }
  ];

  const team = [
    { name: "Sarah Johnson", role: "CEO & Founder", image: "👩‍💼" },
    { name: "Michael Chen", role: "CTO", image: "👨‍💻" },
    { name: "Emily Rodriguez", role: "Head of Product", image: "👩‍🔬" },
    { name: "David Kim", role: "Lead AI Engineer", image: "👨‍🚀" },
    { name: "Lisa Anderson", role: "Head of Customer Success", image: "👩‍💼" },
    { name: "James Wilson", role: "Senior Developer", image: "👨‍💻" }
  ];

  const timeline = [
    { year: "2024", event: "ProfitPilot Founded", description: "Started with a vision to transform MSP profitability analysis" },
    { year: "2024 Q2", event: "Beta Launch", description: "Released beta version to 100 selected MSPs" },
    { year: "2024 Q3", event: "AWS Partnership", description: "Integrated AWS SageMaker for AI predictions" },
    { year: "2024 Q4", event: "Public Launch", description: "Officially launched to the public with 1,000+ users" },
    { year: "2025", event: "Series A Funding", description: "Raised $10M to expand features and team" },
    { year: "2025 Q2", event: "10K Users", description: "Reached milestone of 10,000 active users" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950">
      {/* Background */}
      <div className="absolute inset-0 grid-glow opacity-20" />
      
      <div className="relative z-10 min-h-screen p-6">
        {/* Header */}
        <div className="max-w-7xl mx-auto mb-12">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6 group">
            <ArrowLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
            <span>Back to Home</span>
          </Link>
          
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-5xl font-bold text-white mb-4">About ProfitPilot</h1>
            <p className="text-xl text-slate-400 max-w-3xl mx-auto">
              We're on a mission to revolutionize how Managed Service Providers analyze profitability and make strategic business decisions.
            </p>
          </motion.div>
        </div>

        {/* Stats */}
        <div className="max-w-7xl mx-auto mb-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="glass-effect p-6 rounded-xl border border-white/10 text-center"
              >
                <stat.icon className="h-10 w-10 text-blue-400 mx-auto mb-3" />
                <p className="text-4xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-slate-400">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Story Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="max-w-7xl mx-auto mb-16 glass-effect p-8 rounded-xl border border-white/10"
        >
          <h2 className="text-3xl font-bold text-white mb-6">Our Story</h2>
          <div className="space-y-4 text-slate-300 leading-relaxed">
            <p>
              ProfitPilot was born from a simple observation: Managed Service Providers were drowning in data but starving for insights. 
              Traditional tools were complex, disconnected, and failed to provide the real-time intelligence needed to make critical business decisions.
            </p>
            <p>
              Our founders, having worked in the MSP industry for over a decade, knew there had to be a better way. They envisioned a platform 
              that would seamlessly integrate with existing tools, leverage AI to predict trends, and present insights in a beautiful, intuitive dashboard.
            </p>
            <p>
              Today, ProfitPilot serves thousands of MSPs worldwide, helping them identify unprofitable clients, optimize resource allocation, 
              and forecast revenue with unprecedented accuracy. Powered by AWS's cutting-edge AI technologies, we're continuously innovating 
              to stay ahead of the curve.
            </p>
          </div>
        </motion.div>

        {/* Values */}
        <div className="max-w-7xl mx-auto mb-16">
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-3xl font-bold text-white mb-8 text-center"
          >
            Our Values
          </motion.h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {values.map((value, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
                className="glass-effect p-6 rounded-xl border border-white/10 hover:border-white/20 transition-all"
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-r from-${value.color}-600 to-${value.color}-400 flex items-center justify-center mb-4`}>
                  <value.icon className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{value.title}</h3>
                <p className="text-slate-400">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="max-w-7xl mx-auto mb-16 glass-effect p-8 rounded-xl border border-white/10"
        >
          <h2 className="text-3xl font-bold text-white mb-8 text-center">Our Journey</h2>
          <div className="space-y-6">
            {timeline.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + i * 0.1 }}
                className="flex gap-6 items-start"
              >
                <div className="flex-shrink-0 w-24 text-right">
                  <span className="text-blue-400 font-bold">{item.year}</span>
                </div>
                <div className="relative flex-shrink-0">
                  <div className="w-4 h-4 rounded-full bg-blue-500 border-4 border-slate-900"></div>
                  {i < timeline.length - 1 && (
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-0.5 h-16 bg-slate-700"></div>
                  )}
                </div>
                <div className="flex-1 pb-8">
                  <h3 className="text-xl font-bold text-white mb-1">{item.event}</h3>
                  <p className="text-slate-400">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Team */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="max-w-7xl mx-auto mb-16"
        >
          <h2 className="text-3xl font-bold text-white mb-8 text-center">Meet Our Team</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {team.map((member, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.0 + i * 0.05 }}
                className="glass-effect p-4 rounded-xl border border-white/10 hover:border-white/20 transition-all text-center group cursor-pointer"
              >
                <div className="text-6xl mb-3 group-hover:scale-110 transition-transform">{member.image}</div>
                <h3 className="text-white font-semibold mb-1">{member.name}</h3>
                <p className="text-slate-400 text-sm">{member.role}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.1 }}
          className="max-w-7xl mx-auto text-center glass-effect p-8 rounded-xl border border-white/10"
        >
          <h3 className="text-2xl font-bold text-white mb-2">Join Us on Our Journey</h3>
          <p className="text-slate-400 mb-6">Be part of the future of MSP profitability management</p>
          <div className="flex gap-4 justify-center">
            <Link href="/signup" className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-medium transition-all">
              Get Started
            </Link>
            <Link href="/demo" className="px-6 py-3 bg-slate-800/50 hover:bg-slate-800 text-white rounded-lg font-medium transition-all">
              Try Demo
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
