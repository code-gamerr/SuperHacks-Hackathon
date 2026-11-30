"use client";

import { motion } from "framer-motion";
import { TrendingUp, Brain, Lightbulb, LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  gradient: string;
}

const features: Feature[] = [
  {
    icon: TrendingUp,
    title: "Profit Analytics",
    description:
      "Analyze revenue vs cost with real-time insights. Track client profitability across all service tiers and identify your most valuable relationships.",
    gradient: "from-blue-600 to-cyan-600",
  },
  {
    icon: Brain,
    title: "Smart Forecasting",
    description:
      "AI predictions powered by AWS SageMaker. Get accurate revenue forecasts, predict client churn, and plan resource allocation with confidence.",
    gradient: "from-purple-600 to-pink-600",
  },
  {
    icon: Lightbulb,
    title: "Growth Insights",
    description:
      "Actionable recommendations for optimization. Discover opportunities to reduce costs, improve margins, and scale your MSP business effectively.",
    gradient: "from-orange-600 to-red-600",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 50 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 100,
      damping: 15,
    },
  },
};

export default function Features() {
  return (
    <section id="features" className="relative py-16 sm:py-24 px-4 sm:px-6 lg:px-8 w-full max-w-full">
      {/* Grid background */}
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12 sm:mb-16 px-2"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
            Everything You Need to{" "}
            <span className="text-gradient">Maximize Profit</span>
          </h2>
          <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto px-4">
            Powerful features designed specifically for Managed Service
            Providers to drive profitability and growth.
          </p>
        </motion.div>

        {/* Feature Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8"
        >
          {features.map((feature, _index) => {
            const Icon = feature.icon;
            return (
              <motion.div key={feature.title} variants={itemVariants}>
                <Card className="group h-full">
                  {/* Icon with gradient background */}
                  <div className="relative mb-6">
                    <div
                      className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} opacity-20 blur-2xl group-hover:opacity-30 transition-opacity duration-300`}
                    />
                    <div
                      className={`relative w-16 h-16 rounded-2xl bg-gradient-to-r ${feature.gradient} p-0.5`}
                    >
                      <div className="w-full h-full rounded-2xl bg-slate-950 flex items-center justify-center">
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                    </div>
                  </div>

                  {/* Content */}
                  <h3 className="text-2xl font-bold text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-slate-400 leading-relaxed">
                    {feature.description}
                  </p>

                  {/* Hover effect overlay */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300 rounded-2xl pointer-events-none`}
                  />
                </Card>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Additional CTA Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mt-12 sm:mt-16 text-center"
        >
          <div className="glass-effect rounded-xl sm:rounded-2xl p-6 sm:p-8 md:p-12 border border-blue-500/30 relative overflow-hidden">
            {/* Background glow */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-pink-600/10 blur-3xl" />
            
            <div className="relative z-10">
              <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-4">
                Ready to Transform Your MSP Business?
              </h3>
              <p className="text-base sm:text-lg text-slate-400 mb-6 sm:mb-8 max-w-2xl mx-auto px-4">
                Join hundreds of MSPs already using ProfitPilot to optimize
                their operations and maximize profitability.
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.location.href = "/dashboard"}
                className="px-8 py-4 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold text-lg shadow-lg shadow-blue-500/50 hover:shadow-blue-500/70 transition-all"
              >
                Get Started Free
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
