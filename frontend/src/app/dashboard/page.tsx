'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Authenticator, useAuthenticator } from '@aws-amplify/ui-react';
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  HardDrive, 
  RefreshCw, 
  Settings,
  Building2,
  PieChart,
  Target,
  Briefcase,
  TrendingDown,

  Edit2,
  Check,
  X
} from 'lucide-react';
import Layout from '@/components/Layout';
import StatsCard from '@/components/StatsCard';
import ProfitChart from '@/components/ProfitChart';
import InsightsList from '@/components/InsightsList';
import apiService from '@/services/api';
import '@/lib/amplify-config';

interface UserProfile {
  companyName: string;
  industry: string;
  companySize: string;
  annualRevenue: number;
  numberOfClients: number;
  monthlyBudget: number;
  softwareLicenses: number;
  goals: string[];
  isPubliclyListed: boolean;
  stockSymbol?: string;
  stockExchange?: string;
  serviceRevenue: number;
  salesRevenue: number;
  interestRevenue: number;
  rentRevenue: number;
  operatingExpenses: number;
  personalExpenses: number;
  totalAssets: number;
  shareholderEquity: number;
  businessType: string;
  domainMappings: string[];
}

interface Client {
  revenue: number;
  cost: number;
  status: string;
  [key: string]: unknown;
}

interface Budget {
  allocated: number;
  spent: number;
  [key: string]: unknown;
}

interface License {
  potentialSavings: number;
  [key: string]: unknown;
}

function DashboardContent() {
  const router = useRouter();
  const { user, signOut } = useAuthenticator((context) => [context.user]);
  
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editedProfile, setEditedProfile] = useState<Partial<UserProfile>>({});
  
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalCost: 0,
    totalMargin: 0,
    marginPercent: 0,
    activeClients: 0,
    budgetUtilization: 0,
    licenseSavings: 0,
  });
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      // Check if user has completed onboarding
      const onboardingComplete = localStorage.getItem('onboardingComplete');
      if (!onboardingComplete) {
        router.push('/onboarding');
        return;
      }
      loadDashboardData();
      loadUserProfile();
    }
  }, [user, router]);

  const loadUserProfile = async () => {
    try {
      const profile = await apiService.getUserProfile();
      console.log('User profile loaded:', profile);
      setUserProfile(profile);
      setEditedProfile(profile);
    } catch (error) {
      console.error('Error loading user profile:', error);
      // If profile doesn't exist, user might need to complete onboarding again
      // But don't redirect - let them use the dashboard with default data
    }
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      await apiService.updateUserProfile(editedProfile);
      setUserProfile({ ...userProfile, ...editedProfile } as UserProfile);
      setEditMode(false);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setSaving(false);
    }
  };

  const calculateFinancialMetrics = () => {
    if (!userProfile) return null;

    const totalOperatingRevenue = 
      (userProfile.serviceRevenue || 0) + 
      (userProfile.salesRevenue || 0);
    
    const totalNonOperatingRevenue = 
      (userProfile.interestRevenue || 0) + 
      (userProfile.rentRevenue || 0);
    
    const totalRevenue = totalOperatingRevenue + totalNonOperatingRevenue;
    
    const totalExpenses = 
      (userProfile.operatingExpenses || 0) + 
      (userProfile.personalExpenses || 0);
    
    const netIncome = totalRevenue - totalExpenses;
    const netMargin = totalRevenue > 0 ? (netIncome / totalRevenue) * 100 : 0;
    
    const totalAssets = userProfile.totalAssets || 0;
    const shareholderEquity = userProfile.shareholderEquity || 0;
    const roa = totalAssets > 0 ? (netIncome / totalAssets) * 100 : 0;
    const roe = shareholderEquity > 0 ? (netIncome / shareholderEquity) * 100 : 0;

    return {
      totalOperatingRevenue,
      totalNonOperatingRevenue,
      totalRevenue,
      totalExpenses,
      netIncome,
      netMargin,
      roa,
      roe,
      totalAssets,
      shareholderEquity,
    };
  };

  const loadDashboardData = async () => {
    try {
      setRefreshing(true);
      setLoading(true);

      // Load user-specific clients data
      const clientsData = await apiService.getClients();
      console.log('Clients Data for user:', user?.username, clientsData);
      const clients = Array.isArray(clientsData) ? clientsData : (clientsData.clients || []);
      
      const totalRevenue = clients.reduce((sum: number, c: unknown) => {
        const client = c as Client;
        return sum + (client.revenue || 0);
      }, 0);
      const totalCost = clients.reduce((sum: number, c: unknown) => {
        const client = c as Client;
        return sum + (client.cost || 0);
      }, 0);
      const totalMargin = totalRevenue - totalCost;
      const marginPercent = totalRevenue > 0 ? (totalMargin / totalRevenue) * 100 : 0;
      const activeClients = clients.filter((c: unknown) => {
        const client = c as Client;
        return client.status === 'active';
      }).length;

      // Load user-specific budgets data
      const budgetsData = await apiService.getBudgets();
      const budgets = Array.isArray(budgetsData) ? budgetsData : [];
      const totalAllocated = budgets.reduce((sum: number, b: unknown) => {
        const budget = b as Budget;
        return sum + (budget.allocated || 0);
      }, 0);
      const totalSpent = budgets.reduce((sum: number, b: unknown) => {
        const budget = b as Budget;
        return sum + (budget.spent || 0);
      }, 0);
      const budgetUtilization = totalAllocated > 0 ? (totalSpent / totalAllocated) * 100 : 0;

      // Load user-specific software data
      const softwareData = await apiService.getSoftware();
      const licenses = Array.isArray(softwareData) ? softwareData : [];
      const licenseSavings = licenses.reduce((sum: number, l: unknown) => {
        const license = l as License;
        return sum + (license.potentialSavings || 0);
      }, 0);

      setStats({
        totalRevenue,
        totalCost,
        totalMargin,
        marginPercent,
        activeClients,
        budgetUtilization,
        licenseSavings,
      });

      // Load user-specific insights
      const insightsData = await apiService.getInsights();
      setInsights(insightsData.insights || []);

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  return (
    <Layout user={user} signOut={signOut}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                Welcome back, {userProfile?.companyName || user?.username || 'User'}! 👋
              </h1>
              <p className="text-slate-400">
                {userProfile ? `${userProfile.industry} • ${userProfile.companySize}` : 'Here\'s your personalized business overview'}
              </p>
            </div>
            
            <div className="flex gap-3">
              {userProfile && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowSettings(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-all"
                >
                  <Settings className="w-4 h-4" />
                  <span>Settings</span>
                </motion.button>
              )}
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={loadDashboardData}
                disabled={refreshing}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg transition-all disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </motion.button>
            </div>
          </div>
        </motion.div>

        {loading ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center justify-center h-64"
          >
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-slate-400">Loading your dashboard...</p>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatsCard
                title="Total Revenue"
                value={`$${stats.totalRevenue.toLocaleString()}`}
                trend="+12.5%"
                trendUp={true}
                icon={DollarSign}
                delay={0.1}
              />
              <StatsCard
                title="Profit Margin"
                value={`${stats.marginPercent.toFixed(1)}%`}
                trend="+2.3%"
                trendUp={true}
                icon={TrendingUp}
                delay={0.2}
              />
              <StatsCard
                title="Active Clients"
                value={stats.activeClients.toString()}
                trend="+3 this month"
                trendUp={true}
                icon={Users}
                delay={0.3}
              />
              <StatsCard
                title="License Savings"
                value={`$${stats.licenseSavings.toLocaleString()}`}
                trend="Potential"
                trendUp={false}
                icon={HardDrive}
                delay={0.4}
              />
            </div>

            {/* Company Overview & Financial Metrics */}
            {userProfile && (() => {
              const metrics = calculateFinancialMetrics();
              return metrics ? (
                <>
                  {/* Company Profile Card */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mb-8 bg-gradient-to-br from-slate-900/90 to-slate-800/90 backdrop-blur-xl border border-white/10 p-6 rounded-2xl"
                  >
                    <div className="flex items-start justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="p-3 bg-gradient-to-br from-blue-600/30 to-purple-600/30 rounded-xl">
                          <Building2 className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                          <h2 className="text-2xl font-bold text-white">{userProfile.companyName}</h2>
                          <p className="text-slate-400">{userProfile.industry} • {userProfile.businessType}</p>
                        </div>
                      </div>
                      {userProfile.isPubliclyListed && (
                        <div className="px-4 py-2 bg-blue-600/20 border border-blue-500/30 rounded-lg">
                          <div className="text-xs text-blue-400 mb-1">Stock</div>
                          <div className="text-sm font-bold text-white">{userProfile.stockSymbol}</div>
                          <div className="text-xs text-slate-400">{userProfile.stockExchange}</div>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="p-4 bg-slate-800/50 rounded-lg">
                        <div className="text-xs text-slate-400 mb-1">Company Size</div>
                        <div className="text-lg font-bold text-white">{userProfile.companySize}</div>
                      </div>
                      <div className="p-4 bg-slate-800/50 rounded-lg">
                        <div className="text-xs text-slate-400 mb-1">Annual Revenue</div>
                        <div className="text-lg font-bold text-green-400">${userProfile.annualRevenue.toLocaleString()}</div>
                      </div>
                      <div className="p-4 bg-slate-800/50 rounded-lg">
                        <div className="text-xs text-slate-400 mb-1">Monthly Budget</div>
                        <div className="text-lg font-bold text-blue-400">${userProfile.monthlyBudget.toLocaleString()}</div>
                      </div>
                      <div className="p-4 bg-slate-800/50 rounded-lg">
                        <div className="text-xs text-slate-400 mb-1">Clients</div>
                        <div className="text-lg font-bold text-purple-400">{userProfile.numberOfClients}</div>
                      </div>
                    </div>

                    {/* Service Domains */}
                    {userProfile.domainMappings.length > 0 && (
                      <div className="mt-4">
                        <div className="text-xs text-slate-400 mb-2">Service Domains</div>
                        <div className="flex flex-wrap gap-2">
                          {userProfile.domainMappings.map((domain) => (
                            <span
                              key={domain}
                              className="px-3 py-1 bg-blue-600/20 border border-blue-500/30 rounded-full text-xs text-blue-300"
                            >
                              {domain}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Goals */}
                    {userProfile.goals.length > 0 && (
                      <div className="mt-4">
                        <div className="text-xs text-slate-400 mb-2">Business Goals</div>
                        <div className="flex flex-wrap gap-2">
                          {userProfile.goals.map((goal) => (
                            <span
                              key={goal}
                              className="px-3 py-1 bg-green-600/20 border border-green-500/30 rounded-full text-xs text-green-300"
                            >
                              {goal}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>

                  {/* Financial Metrics Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {/* Revenue Breakdown */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 }}
                      className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-6 rounded-2xl"
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <PieChart className="w-5 h-5 text-green-400" />
                        <h3 className="text-lg font-bold text-white">Revenue Breakdown</h3>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-green-400">Operating Revenue</span>
                            <span className="text-white font-semibold">${metrics.totalOperatingRevenue.toLocaleString()}</span>
                          </div>
                          <div className="pl-4 space-y-1 text-xs">
                            <div className="flex justify-between text-slate-400">
                              <span>• Service Revenue</span>
                              <span>${userProfile.serviceRevenue.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-slate-400">
                              <span>• Sales Revenue</span>
                              <span>${userProfile.salesRevenue.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="border-t border-white/10 pt-3">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-blue-400">Non-Operating Revenue</span>
                            <span className="text-white font-semibold">${metrics.totalNonOperatingRevenue.toLocaleString()}</span>
                          </div>
                          <div className="pl-4 space-y-1 text-xs">
                            <div className="flex justify-between text-slate-400">
                              <span>• Interest Income</span>
                              <span>${userProfile.interestRevenue.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-slate-400">
                              <span>• Rental Income</span>
                              <span>${userProfile.rentRevenue.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                        <div className="border-t border-white/10 pt-3">
                          <div className="flex justify-between text-base font-bold">
                            <span className="text-slate-300">Total Revenue</span>
                            <span className="text-green-400">${metrics.totalRevenue.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Expense Breakdown */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.7 }}
                      className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-6 rounded-2xl"
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <TrendingDown className="w-5 h-5 text-red-400" />
                        <h3 className="text-lg font-bold text-white">Expense Analysis</h3>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-red-400">Operating Expenses</span>
                          <span className="text-white font-semibold">${userProfile.operatingExpenses.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-red-400">Personal Expenses</span>
                          <span className="text-white font-semibold">${userProfile.personalExpenses.toLocaleString()}</span>
                        </div>
                        <div className="border-t border-white/10 pt-3">
                          <div className="flex justify-between text-base font-bold">
                            <span className="text-slate-300">Total Expenses</span>
                            <span className="text-red-400">${metrics.totalExpenses.toLocaleString()}</span>
                          </div>
                        </div>
                        <div className="border-t border-white/10 pt-3">
                          <div className="flex justify-between text-base font-bold">
                            <span className="text-slate-300">Net Income</span>
                            <span className={metrics.netIncome >= 0 ? 'text-green-400' : 'text-red-400'}>
                              ${metrics.netIncome.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between text-sm mt-1">
                            <span className="text-slate-400">Net Margin</span>
                            <span className={metrics.netMargin >= 0 ? 'text-green-400' : 'text-red-400'}>
                              {metrics.netMargin.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Financial Ratios */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 }}
                      className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-6 rounded-2xl"
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <Target className="w-5 h-5 text-purple-400" />
                        <h3 className="text-lg font-bold text-white">Key Ratios</h3>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-slate-400">Return on Assets (ROA)</span>
                            <span className="text-lg font-bold text-purple-400">{metrics.roa.toFixed(1)}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                              style={{ width: `${Math.min(Math.abs(metrics.roa), 100)}%` }}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-slate-400">Return on Equity (ROE)</span>
                            <span className="text-lg font-bold text-blue-400">{metrics.roe.toFixed(1)}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full"
                              style={{ width: `${Math.min(Math.abs(metrics.roe), 100)}%` }}
                            />
                          </div>
                        </div>
                        <div className="pt-3 border-t border-white/10">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-slate-400">Total Assets</span>
                            <span className="text-white font-semibold">${metrics.totalAssets.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-400">Shareholder Equity</span>
                            <span className="text-white font-semibold">${metrics.shareholderEquity.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </>
              ) : null;
            })()}

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              {/* Profitability Chart */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-6 rounded-2xl"
              >
                <h2 className="text-xl font-bold text-white mb-4">Profitability Trend</h2>
                <ProfitChart />
              </motion.div>

              {/* Budget Overview */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-6 rounded-2xl"
              >
                <h2 className="text-xl font-bold text-white mb-4">Budget Overview</h2>
                <div className="flex flex-col items-center justify-center py-8">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.8, type: 'spring' }}
                    className="text-6xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent mb-4"
                  >
                    {stats.budgetUtilization.toFixed(0)}%
                  </motion.div>
                  <div className="text-slate-400 mb-6">Budget Utilization</div>
                  
                  <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(stats.budgetUtilization, 100)}%` }}
                      transition={{ delay: 0.9, duration: 1 }}
                      className={`h-full rounded-full ${
                        stats.budgetUtilization > 90
                          ? 'bg-gradient-to-r from-red-500 to-pink-500'
                          : 'bg-gradient-to-r from-blue-500 to-purple-500'
                      }`}
                    />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Insights Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-slate-900/50 backdrop-blur-xl border border-white/10 p-6 rounded-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-white">AI-Powered Insights</h2>
                <span className="px-3 py-1 bg-gradient-to-r from-blue-600/30 to-purple-600/30 text-blue-400 text-sm rounded-full border border-blue-500/30">
                  Personalized for you
                </span>
              </div>
              <InsightsList insights={insights} />
            </motion.div>
          </>
        )}

        {/* Settings Modal */}
        <AnimatePresence>
          {showSettings && userProfile && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => !editMode && setShowSettings(false)}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
              />

              {/* Modal */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
              >
                <div className="bg-slate-900 border border-white/10 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
                  {/* Header */}
                  <div className="sticky top-0 bg-slate-900 border-b border-white/10 p-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-gradient-to-br from-blue-600/30 to-purple-600/30 rounded-lg">
                        <Settings className="w-5 h-5 text-blue-400" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-white">Company Settings</h2>
                        <p className="text-sm text-slate-400">Manage your company information</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {editMode ? (
                        <>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => {
                              setEditMode(false);
                              setEditedProfile(userProfile);
                            }}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg flex items-center gap-2"
                          >
                            <X className="w-4 h-4" />
                            Cancel
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleSaveProfile}
                            disabled={saving}
                            className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-lg flex items-center gap-2 disabled:opacity-50"
                          >
                            <Check className="w-4 h-4" />
                            {saving ? 'Saving...' : 'Save Changes'}
                          </motion.button>
                        </>
                      ) : (
                        <>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setEditMode(true)}
                            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
                          >
                            <Edit2 className="w-4 h-4" />
                            Edit
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setShowSettings(false)}
                            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg"
                          >
                            Close
                          </motion.button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-6 space-y-6">
                    {/* Company Basics */}
                    <div className="bg-slate-800/50 p-5 rounded-xl">
                      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-blue-400" />
                        Company Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Company Name</label>
                          {editMode ? (
                            <input
                              type="text"
                              value={editedProfile.companyName || ''}
                              onChange={(e) => setEditedProfile({ ...editedProfile, companyName: e.target.value })}
                              className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            />
                          ) : (
                            <div className="text-white font-medium">{userProfile.companyName}</div>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Industry</label>
                          {editMode ? (
                            <input
                              type="text"
                              value={editedProfile.industry || ''}
                              onChange={(e) => setEditedProfile({ ...editedProfile, industry: e.target.value })}
                              className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            />
                          ) : (
                            <div className="text-white font-medium">{userProfile.industry}</div>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Company Size</label>
                          {editMode ? (
                            <input
                              type="text"
                              value={editedProfile.companySize || ''}
                              onChange={(e) => setEditedProfile({ ...editedProfile, companySize: e.target.value })}
                              className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            />
                          ) : (
                            <div className="text-white font-medium">{userProfile.companySize}</div>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Business Type</label>
                          {editMode ? (
                            <input
                              type="text"
                              value={editedProfile.businessType || ''}
                              onChange={(e) => setEditedProfile({ ...editedProfile, businessType: e.target.value })}
                              className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            />
                          ) : (
                            <div className="text-white font-medium">{userProfile.businessType}</div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Financial Information */}
                    <div className="bg-slate-800/50 p-5 rounded-xl">
                      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-green-400" />
                        Financial Information
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Annual Revenue</label>
                          {editMode ? (
                            <input
                              type="number"
                              value={editedProfile.annualRevenue || 0}
                              onChange={(e) => setEditedProfile({ ...editedProfile, annualRevenue: Number(e.target.value) })}
                              className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            />
                          ) : (
                            <div className="text-white font-medium">${userProfile.annualRevenue.toLocaleString()}</div>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Monthly Budget</label>
                          {editMode ? (
                            <input
                              type="number"
                              value={editedProfile.monthlyBudget || 0}
                              onChange={(e) => setEditedProfile({ ...editedProfile, monthlyBudget: Number(e.target.value) })}
                              className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            />
                          ) : (
                            <div className="text-white font-medium">${userProfile.monthlyBudget.toLocaleString()}</div>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Service Revenue</label>
                          {editMode ? (
                            <input
                              type="number"
                              value={editedProfile.serviceRevenue || 0}
                              onChange={(e) => setEditedProfile({ ...editedProfile, serviceRevenue: Number(e.target.value) })}
                              className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            />
                          ) : (
                            <div className="text-white font-medium">${userProfile.serviceRevenue.toLocaleString()}</div>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Sales Revenue</label>
                          {editMode ? (
                            <input
                              type="number"
                              value={editedProfile.salesRevenue || 0}
                              onChange={(e) => setEditedProfile({ ...editedProfile, salesRevenue: Number(e.target.value) })}
                              className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            />
                          ) : (
                            <div className="text-white font-medium">${userProfile.salesRevenue.toLocaleString()}</div>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Operating Expenses</label>
                          {editMode ? (
                            <input
                              type="number"
                              value={editedProfile.operatingExpenses || 0}
                              onChange={(e) => setEditedProfile({ ...editedProfile, operatingExpenses: Number(e.target.value) })}
                              className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            />
                          ) : (
                            <div className="text-white font-medium">${userProfile.operatingExpenses.toLocaleString()}</div>
                          )}
                        </div>
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Personal Expenses</label>
                          {editMode ? (
                            <input
                              type="number"
                              value={editedProfile.personalExpenses || 0}
                              onChange={(e) => setEditedProfile({ ...editedProfile, personalExpenses: Number(e.target.value) })}
                              className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                            />
                          ) : (
                            <div className="text-white font-medium">${userProfile.personalExpenses.toLocaleString()}</div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Stock Information */}
                    {userProfile.isPubliclyListed && (
                      <div className="bg-slate-800/50 p-5 rounded-xl">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-blue-400" />
                          Stock Information
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm text-slate-400 mb-2">Stock Symbol</label>
                            {editMode ? (
                              <input
                                type="text"
                                value={editedProfile.stockSymbol || ''}
                                onChange={(e) => setEditedProfile({ ...editedProfile, stockSymbol: e.target.value })}
                                className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                              />
                            ) : (
                              <div className="text-white font-medium">{userProfile.stockSymbol}</div>
                            )}
                          </div>
                          <div>
                            <label className="block text-sm text-slate-400 mb-2">Stock Exchange</label>
                            {editMode ? (
                              <input
                                type="text"
                                value={editedProfile.stockExchange || ''}
                                onChange={(e) => setEditedProfile({ ...editedProfile, stockExchange: e.target.value })}
                                className="w-full px-4 py-2 bg-slate-900 border border-white/10 rounded-lg text-white focus:outline-none focus:border-blue-500"
                              />
                            ) : (
                              <div className="text-white font-medium">{userProfile.stockExchange}</div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Service Domains */}
                    <div className="bg-slate-800/50 p-5 rounded-xl">
                      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-purple-400" />
                        Service Domains & Goals
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Service Domains</label>
                          <div className="flex flex-wrap gap-2">
                            {userProfile.domainMappings.map((domain) => (
                              <span
                                key={domain}
                                className="px-3 py-1 bg-blue-600/20 border border-blue-500/30 rounded-full text-sm text-blue-300"
                              >
                                {domain}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm text-slate-400 mb-2">Business Goals</label>
                          <div className="flex flex-wrap gap-2">
                            {userProfile.goals.map((goal) => (
                              <span
                                key={goal}
                                className="px-3 py-1 bg-green-600/20 border border-green-500/30 rounded-full text-sm text-green-300"
                              >
                                {goal}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}

export default function Dashboard() {
  return (
    <Authenticator>
      <DashboardContent />
    </Authenticator>
  );
}
