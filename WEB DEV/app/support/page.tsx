"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Mail, MessageCircle, Phone, Clock, HelpCircle, Send, MapPin } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

export default function SupportPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState("general");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Thank you for reaching out!\n\nWe've received your message and will respond within 24 hours.\n\nCategory: ${category}\nSubject: ${subject}`);
    // Reset form
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setCategory("general");
  };

  const contactMethods = [
    {
      icon: Mail,
      title: "Email Support",
      description: "Get help via email",
      contact: "support@profitpilot.com",
      response: "Response within 24 hours",
      color: "blue"
    },
    {
      icon: MessageCircle,
      title: "Live Chat",
      description: "Chat with our team",
      contact: "Available 9 AM - 6 PM EST",
      response: "Instant response",
      color: "green"
    },
    {
      icon: Phone,
      title: "Phone Support",
      description: "Speak with an expert",
      contact: "+1 (555) 123-4567",
      response: "Mon-Fri, 9 AM - 6 PM EST",
      color: "purple"
    }
  ];

  const faqs = [
    {
      question: "How do I get started with ProfitPilot?",
      answer: "Sign up for an account, connect your data sources, and our AI will start analyzing your profitability within minutes."
    },
    {
      question: "What integrations are supported?",
      answer: "We support 50+ integrations including QuickBooks, Xero, ConnectWise, Autotask, and many more billing and PSA tools."
    },
    {
      question: "Is my data secure?",
      answer: "Yes! We use AWS Cognito for authentication and encrypt all data in transit and at rest. We're SOC 2 Type II compliant."
    },
    {
      question: "Can I export my reports?",
      answer: "Absolutely! Export reports in PDF, CSV, or Excel format with just one click."
    },
    {
      question: "What's included in the free trial?",
      answer: "The 14-day free trial includes full access to all features, unlimited users, and premium support."
    },
    {
      question: "How does the AI forecasting work?",
      answer: "Our AWS SageMaker-powered AI analyzes historical data, identifies patterns, and predicts future trends with 95% accuracy."
    }
  ];

  const resources = [
    { title: "Documentation", desc: "Browse our comprehensive guides", link: "/documentation" },
    { title: "Video Tutorials", desc: "Watch step-by-step tutorials", link: "#videos" },
    { title: "Community Forum", desc: "Connect with other users", link: "#forum" },
    { title: "System Status", desc: "Check service status", link: "#status" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-green-950 to-slate-950">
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
            <HelpCircle className="h-16 w-16 text-green-400 mx-auto mb-4" />
            <h1 className="text-5xl font-bold text-white mb-4">Support Center</h1>
            <p className="text-xl text-slate-400 max-w-3xl mx-auto">
              We're here to help! Get the support you need, whenever you need it.
            </p>
          </motion.div>
        </div>

        {/* Contact Methods */}
        <div className="max-w-7xl mx-auto mb-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {contactMethods.map((method, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="glass-effect p-6 rounded-xl border border-white/10 hover:border-white/20 transition-all group cursor-pointer"
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-r from-${method.color}-600 to-${method.color}-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <method.icon className="h-7 w-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{method.title}</h3>
                <p className="text-slate-400 text-sm mb-3">{method.description}</p>
                <p className="text-white font-medium mb-1">{method.contact}</p>
                <div className="flex items-center gap-2 text-slate-500 text-sm">
                  <Clock className="h-4 w-4" />
                  <span>{method.response}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Contact Form & Resources */}
        <div className="max-w-7xl mx-auto mb-12 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="lg:col-span-2 glass-effect p-8 rounded-xl border border-white/10"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Send us a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-2">
                    Your Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                    placeholder="you@example.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="category" className="block text-sm font-medium text-slate-300 mb-2">
                  Category
                </label>
                <select
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                >
                  <option value="general">General Inquiry</option>
                  <option value="technical">Technical Support</option>
                  <option value="billing">Billing Question</option>
                  <option value="feature">Feature Request</option>
                  <option value="bug">Bug Report</option>
                </select>
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium text-slate-300 mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  placeholder="How can we help?"
                  required
                />
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium text-slate-300 mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={6}
                  className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all resize-none"
                  placeholder="Describe your issue or question in detail..."
                  required
                />
              </div>

              <Button type="submit" className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700" size="lg">
                <Send className="mr-2 h-5 w-5" />
                Send Message
              </Button>
            </form>
          </motion.div>

          {/* Helpful Resources */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-6"
          >
            {/* Resources */}
            <div className="glass-effect p-6 rounded-xl border border-white/10">
              <h3 className="text-xl font-bold text-white mb-4">Helpful Resources</h3>
              <div className="space-y-3">
                {resources.map((resource, i) => (
                  <Link
                    key={i}
                    href={resource.link}
                    className="block p-3 bg-slate-900/30 rounded-lg hover:bg-slate-900/50 transition-all"
                  >
                    <p className="text-white font-medium">{resource.title}</p>
                    <p className="text-slate-400 text-sm">{resource.desc}</p>
                  </Link>
                ))}
              </div>
            </div>

            {/* Office Info */}
            <div className="glass-effect p-6 rounded-xl border border-white/10">
              <h3 className="text-xl font-bold text-white mb-4">Office Location</h3>
              <div className="space-y-3 text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-green-400 flex-shrink-0 mt-1" />
                  <div>
                    <p>123 Tech Boulevard</p>
                    <p>San Francisco, CA 94105</p>
                    <p>United States</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-green-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="font-medium text-white">Business Hours</p>
                    <p className="text-sm">Mon-Fri: 9 AM - 6 PM EST</p>
                    <p className="text-sm">Sat-Sun: Closed</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* FAQs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="max-w-7xl mx-auto glass-effect p-8 rounded-xl border border-white/10"
        >
          <h2 className="text-3xl font-bold text-white mb-8 text-center">Frequently Asked Questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faqs.map((faq, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.05 }}
                className="p-5 bg-slate-900/30 rounded-lg hover:bg-slate-900/50 transition-all"
              >
                <h3 className="text-lg font-semibold text-white mb-2">{faq.question}</h3>
                <p className="text-slate-400 text-sm">{faq.answer}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
