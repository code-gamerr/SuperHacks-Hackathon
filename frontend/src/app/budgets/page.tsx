'use client';

import { useState, useEffect } from 'react';
import { useAuthenticator } from '@aws-amplify/ui-react';
import api from '@/services/api';
import Layout from '@/components/Layout';

interface Budget {
  budgetId: string;
  month: string;
  department: string;
  allocated: number;
  spent: number;
  remaining: number;
  utilizationPercent: number;
  category: string;
  owner: string;
  status: string;
}

export default function BudgetsPage() {
  const { user, signOut } = useAuthenticator((context) => [context.user]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBudgets();
  }, []);

  const fetchBudgets = async () => {
    try {
      setLoading(true);
      const data = await api.getBudgets();
      setBudgets(data);
      setError(null);
    } catch (err) {
      setError('Failed to load budgets');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-track': return 'bg-green-500/20 text-green-400 border border-green-500/30';
      case 'warning': return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
      case 'over-budget': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
    }
  };

  const getProgressColor = (percent: number) => {
    if (percent > 100) return 'bg-gradient-to-r from-red-500 to-pink-500';
    if (percent > 85) return 'bg-gradient-to-r from-amber-500 to-orange-500';
    return 'bg-gradient-to-r from-green-500 to-emerald-500';
  };

  const totalAllocated = budgets.reduce((sum, b) => sum + b.allocated, 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = budgets.reduce((sum, b) => sum + b.remaining, 0);
  const overallUtilization = totalAllocated > 0 ? (totalSpent / totalAllocated * 100) : 0;

  if (loading) {
    return (
      <Layout user={user} signOut={signOut}>
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-slate-400">Loading budgets...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout user={user} signOut={signOut}>
        <div className="p-8">
          <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4">
            <p className="text-red-400">{error}</p>
            <button 
              onClick={fetchBudgets}
              className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout user={user} signOut={signOut}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Department Budgets</h1>
          <p className="text-slate-400">Monitor spending and budget utilization across departments</p>
        </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Total Allocated</div>
          <div className="text-3xl font-bold text-white">
            ${totalAllocated.toLocaleString()}
          </div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Total Spent</div>
          <div className="text-3xl font-bold text-blue-400">
            ${totalSpent.toLocaleString()}
          </div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Remaining</div>
          <div className={`text-3xl font-bold ${totalRemaining >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            ${Math.abs(totalRemaining).toLocaleString()}
          </div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Utilization</div>
          <div className={`text-3xl font-bold ${overallUtilization > 100 ? 'text-red-400' : 'text-blue-400'}`}>
            {overallUtilization.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Budget Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {budgets.map((budget) => (
          <div key={budget.budgetId} className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-slate-800/50 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold text-white">{budget.department}</h3>
                <p className="text-sm text-slate-400">{budget.category}</p>
              </div>
              <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(budget.status)}`}>
                {budget.status}
              </span>
            </div>

            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">Budget Owner</span>
                <span className="font-medium text-white">{budget.owner}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Period</span>
                <span className="font-medium text-white">{budget.month}</span>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Allocated</span>
                <span className="font-semibold text-white">
                  ${budget.allocated.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Spent</span>
                <span className="font-semibold text-blue-400">
                  ${budget.spent.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-400">Remaining</span>
                <span className={`font-semibold ${budget.remaining >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  ${Math.abs(budget.remaining).toLocaleString()}
                  {budget.remaining < 0 && ' over'}
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-400">Utilization</span>
                <span className={`font-bold ${budget.utilizationPercent > 100 ? 'text-red-400' : 'text-white'}`}>
                  {budget.utilizationPercent.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-slate-700 rounded-full h-3">
                <div
                  className={`h-3 rounded-full transition-all ${getProgressColor(budget.utilizationPercent)}`}
                  style={{ width: `${Math.min(budget.utilizationPercent, 100)}%` }}
                />
              </div>
            </div>

            {/* Alert */}
            {budget.utilizationPercent > 90 && (
              <div className={`mt-4 p-3 rounded-lg border ${
                budget.utilizationPercent > 100 
                  ? 'bg-red-500/20 border-red-500/30' 
                  : 'bg-amber-500/20 border-amber-500/30'
              }`}>
                <p className={`text-sm font-medium ${
                  budget.utilizationPercent > 100 ? 'text-red-400' : 'text-amber-400'
                }`}>
                  {budget.utilizationPercent > 100 
                    ? '⚠️ Over budget! Immediate action required.'
                    : '⚡ Nearing budget limit. Monitor closely.'}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {budgets.length === 0 && (
        <div className="text-center py-12 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl">
          <p className="text-slate-400">No budgets found. Create departmental budgets to track spending.</p>
        </div>
      )}
      </div>
    </Layout>
  );
}
