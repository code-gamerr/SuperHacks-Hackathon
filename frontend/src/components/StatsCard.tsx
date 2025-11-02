'use client';

import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string;
  trend?: string;
  trendUp?: boolean;
  icon: LucideIcon;
  delay?: number;
}

export default function StatsCard({ title, value, trend, trendUp, icon: Icon, delay = 0 }: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="relative group"
    >
      {/* Glow effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <div className="relative bg-slate-900/50 backdrop-blur-xl border border-white/10 p-6 rounded-2xl hover:border-white/20 transition-all">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <p className="text-slate-400 text-sm mb-2">
              {title}
            </p>
            <h3 className="text-3xl font-bold text-white mb-2">
              {value}
            </h3>
            {trend && (
              <motion.p
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: delay + 0.2 }}
                className={`text-sm flex items-center gap-1 ${
                  trendUp ? 'text-green-400' : 'text-slate-400'
                }`}
              >
                {trendUp && (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                )}
                {trend}
              </motion.p>
            )}
          </div>
          
          <motion.div
            whileHover={{ rotate: 360, scale: 1.1 }}
            transition={{ duration: 0.5 }}
            className="p-3 bg-gradient-to-br from-blue-600/30 to-purple-600/30 rounded-xl border border-white/10"
          >
            <Icon className="w-6 h-6 text-blue-400" />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
