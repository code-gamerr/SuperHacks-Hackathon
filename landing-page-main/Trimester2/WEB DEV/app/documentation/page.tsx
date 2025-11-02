"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Book, Search, ChevronRight, Code, Zap, Database, Shield, BarChart, Settings } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function DocumentationPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedGuides, setExpandedGuides] = useState<number[]>([]);

  const toggleGuide = (index: number) => {
    if (expandedGuides.includes(index)) {
      setExpandedGuides(expandedGuides.filter(i => i !== index));
    } else {
      setExpandedGuides([...expandedGuides, index]);
    }
  };

  const sections = [
    {
      icon: Zap,
      title: "Getting Started",
      description: "Quick start guide to set up your ProfitPilot dashboard",
      topics: ["Installation", "Configuration", "First Steps", "Basic Setup"],
      color: "blue"
    },
    {
      icon: BarChart,
      title: "Analytics & Reports",
      description: "Learn how to analyze profitability and generate reports",
      topics: ["Revenue Analytics", "Client Profitability", "Custom Reports", "Data Export"],
      color: "purple"
    },
    {
      icon: Database,
      title: "Data Integration",
      description: "Connect your data sources and manage integrations",
      topics: ["API Integration", "Data Import", "Sync Settings", "Webhooks"],
      color: "green"
    },
    {
      icon: Shield,
      title: "Security & Privacy",
      description: "Understanding security features and data protection",
      topics: ["AWS Cognito", "Data Encryption", "Access Control", "Compliance"],
      color: "red"
    },
    {
      icon: Settings,
      title: "Configuration",
      description: "Customize your dashboard and settings",
      topics: ["Dashboard Layout", "Notifications", "User Preferences", "API Keys"],
      color: "yellow"
    },
    {
      icon: Code,
      title: "API Reference",
      description: "Developer documentation for ProfitPilot API",
      topics: ["Authentication", "Endpoints", "Rate Limits", "SDK"],
      color: "pink"
    }
  ];

  const quickLinks = [
    { title: "Video Tutorials", desc: "Watch step-by-step guides", link: "#videos" },
    { title: "FAQ", desc: "Common questions answered", link: "#faq" },
    { title: "Community Forum", desc: "Join discussions", link: "#forum" },
    { title: "Changelog", desc: "What's new", link: "#changelog" }
  ];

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
            className="text-center mb-8"
          >
            <Book className="h-16 w-16 text-blue-400 mx-auto mb-4" />
            <h1 className="text-5xl font-bold text-white mb-4">Documentation</h1>
            <p className="text-xl text-slate-400 max-w-2xl mx-auto">
              Everything you need to know about using ProfitPilot effectively
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="max-w-2xl mx-auto"
          >
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documentation..."
                className="w-full pl-12 pr-4 py-4 bg-slate-900/50 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </motion.div>
        </div>

        {/* Quick Links */}
        <div className="max-w-7xl mx-auto mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {quickLinks.map((link, i) => (
              <a
                key={i}
                href={link.link}
                className="glass-effect p-4 rounded-lg border border-white/10 hover:border-blue-500/50 transition-all group"
              >
                <h3 className="text-white font-semibold mb-1 group-hover:text-blue-400 transition-colors">
                  {link.title}
                </h3>
                <p className="text-slate-400 text-sm">{link.desc}</p>
              </a>
            ))}
          </motion.div>
        </div>

        {/* Documentation Sections */}
        <div className="max-w-7xl mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-3xl font-bold text-white mb-6"
          >
            Browse by Category
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sections.map((section, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="glass-effect p-6 rounded-xl border border-white/10 hover:border-white/20 transition-all group cursor-pointer"
              >
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-r from-${section.color}-600 to-${section.color}-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <section.icon className="h-6 w-6 text-white" />
                </div>
                
                <h3 className="text-xl font-bold text-white mb-2 group-hover:text-blue-400 transition-colors">
                  {section.title}
                </h3>
                <p className="text-slate-400 text-sm mb-4">{section.description}</p>
                
                <div className="space-y-2">
                  {section.topics.map((topic, j) => (
                    <div key={j} className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors">
                      <ChevronRight className="h-4 w-4" />
                      <span className="text-sm">{topic}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Popular Guides */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="max-w-7xl mx-auto mt-12 glass-effect p-8 rounded-xl border border-white/10"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Popular Guides</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { 
                title: "How to Set Up Client Profitability Tracking", 
                time: "10 min read",
                content: "Learn how to configure client-specific tracking, set up profit margins, and monitor revenue vs. costs in real-time. This comprehensive guide covers data source integration, custom metric creation, and automated reporting."
              },
              { 
                title: "Integrating Your Billing System", 
                time: "15 min read",
                content: "Step-by-step instructions for connecting QuickBooks, Xero, FreshBooks, and other billing platforms. Includes API authentication, data sync settings, and troubleshooting common integration issues."
              },
              { 
                title: "Understanding AI-Powered Recommendations", 
                time: "8 min read",
                content: "Discover how ProfitPilot's AWS SageMaker AI analyzes your data to provide actionable insights. Learn about prediction accuracy, recommendation types, and how to implement AI-driven strategies."
              },
              { 
                title: "Creating Custom Reports", 
                time: "12 min read",
                content: "Build custom reports tailored to your business needs. This guide covers report builder interface, data filtering, visualization options, scheduling automated reports, and export formats (PDF, CSV, Excel)."
              },
              { 
                title: "Managing Team Access & Permissions", 
                time: "6 min read",
                content: "Set up role-based access control for your team. Learn how to create user roles, assign permissions, manage team members, and configure data visibility settings for different departments."
              },
              { 
                title: "Exporting Data for Tax Purposes", 
                time: "5 min read",
                content: "Generate tax-ready reports with one click. Includes guidance on selecting the right date ranges, filtering transactions, exporting in accountant-friendly formats, and ensuring compliance with tax regulations."
              }
            ].map((guide, i) => (
              <div
                key={i}
                className="bg-slate-900/30 rounded-lg hover:bg-slate-900/50 transition-all cursor-pointer overflow-hidden border border-white/5"
              >
                <div
                  onClick={() => toggleGuide(i)}
                  className="flex items-center justify-between p-4 group"
                >
                  <div className="flex items-center gap-3 flex-1">
                    <Book className="h-5 w-5 text-blue-400 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-white group-hover:text-blue-400 transition-colors">{guide.title}</p>
                      <p className="text-slate-500 text-xs">{guide.time}</p>
                    </div>
                  </div>
                  <motion.div
                    animate={{ rotate: expandedGuides.includes(i) ? 90 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronRight className="h-5 w-5 text-slate-600 group-hover:text-blue-400 transition-colors" />
                  </motion.div>
                </div>
                
                <motion.div
                  initial={false}
                  animate={{
                    height: expandedGuides.includes(i) ? "auto" : 0,
                    opacity: expandedGuides.includes(i) ? 1 : 0
                  }}
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 pt-0">
                    <div className="pl-8 border-l-2 border-blue-500/30">
                      <p className="text-slate-400 text-sm leading-relaxed mb-3">
                        {guide.content}
                      </p>
                      <div className="flex gap-2">
                        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg transition-all">
                          Read Guide
                        </button>
                        <button className="px-4 py-2 bg-slate-800/50 hover:bg-slate-800 text-white text-sm rounded-lg transition-all">
                          Watch Video
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Help Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="max-w-7xl mx-auto mt-8 text-center glass-effect p-8 rounded-xl border border-white/10"
        >
          <h3 className="text-2xl font-bold text-white mb-2">Can't find what you're looking for?</h3>
          <p className="text-slate-400 mb-6">Our support team is here to help you succeed</p>
          <div className="flex gap-4 justify-center">
            <Link href="/support" className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-medium transition-all">
              Contact Support
            </Link>
            <Link href="/" className="px-6 py-3 bg-slate-800/50 hover:bg-slate-800 text-white rounded-lg font-medium transition-all">
              Back to Home
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
