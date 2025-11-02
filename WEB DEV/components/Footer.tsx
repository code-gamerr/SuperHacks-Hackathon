"use client";

import { motion } from "framer-motion";

const links = [
  { label: "About", href: "/about" },
  { label: "Documentation", href: "/documentation" },
  { label: "Support", href: "/support" },
  { label: "Privacy Policy", href: "#" },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-white/10 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 overflow-hidden w-full">
      {/* Gradient divider line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent" />

      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600">
                <span className="text-lg font-bold text-white">PP</span>
              </div>
              <span className="text-xl font-bold text-gradient">
                ProfitPilot
              </span>
            </div>
            <p className="text-sm text-slate-400">
              AI-Driven Profitability Dashboard for Managed Service Providers
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">Links</h4>
            <ul className="space-y-2">
              {links.map((link) => (
                <li key={link.label}>
                  <motion.a
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                    whileHover={{ x: 2 }}
                  >
                    {link.label}
                  </motion.a>
                </li>
              ))}
            </ul>
          </div>

          {/* AWS Badge */}
          <div>
            <h4 className="text-sm font-semibold text-white mb-4">
              Powered By
            </h4>
            <div className="glass-effect rounded-lg p-4 border border-blue-500/30">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded flex items-center justify-center">
                  <span className="text-white font-bold text-xs">AWS</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Amazon Web Services
                  </p>
                  <p className="text-xs text-slate-400">
                    SageMaker • Lambda • DynamoDB
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom section */}
        <div className="pt-8 border-t border-white/5">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-slate-500">
              © {new Date().getFullYear()} ProfitPilot. All rights reserved.
            </p>
            <div className="flex gap-6">
              <motion.a
                href="#"
                className="text-sm text-slate-400 hover:text-white transition-colors"
                whileHover={{ y: -2 }}
              >
                Terms of Service
              </motion.a>
              <motion.a
                href="#"
                className="text-sm text-slate-400 hover:text-white transition-colors"
                whileHover={{ y: -2 }}
              >
                Support
              </motion.a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
