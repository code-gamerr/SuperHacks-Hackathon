'use client';

import { useState, useEffect } from 'react';
import { useAuthenticator } from '@aws-amplify/ui-react';
import api from '@/services/api';
import Layout from '@/components/Layout';

interface Insight {
  insightId: string;
  createdAt: number;
  type: 'cost-reduction' | 'upsell' | 'churn-risk' | 'license-optimization' | 'budget-alert';
  severity: 'low' | 'medium' | 'high';
  title: string;
  description: string;
  recommendation: string;
  potentialImpact: string;
  dataSource: string;
  ttl: number;
}

export default function InsightsPage() {
  const { user, signOut } = useAuthenticator((context) => [context.user]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'cost-reduction' | 'upsell' | 'churn-risk' | 'license-optimization' | 'budget-alert'>('all');

  useEffect(() => {
    fetchInsights();
  }, []);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const data = await api.getInsights();
      // Handle both array and object with insights property
      const insightsArray = Array.isArray(data) ? data : (data?.insights || []);
      setInsights(insightsArray);
      setError(null);
    } catch (err) {
      setError('Failed to load insights');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredInsights = filter === 'all' 
    ? insights 
    : insights.filter(i => i.type === filter);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-500/20 text-red-300 border-red-500/30';
      case 'medium': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'low': return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      default: return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'cost-reduction': return '💰';
      case 'upsell': return '📈';
      case 'churn-risk': return '⚠️';
      case 'license-optimization': return '⚡';
      case 'budget-alert': return '🔔';
      default: return '💡';
    }
  };

  const _totalValue = 0; // Insights don't have a numeric potentialValue field
  const highCount = insights.filter(i => i.severity === 'high').length;
  const mediumCount = insights.filter(i => i.severity === 'medium').length;

  const formatTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto"></div>
          <p className="mt-4 text-slate-300">Generating AI insights...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 bg-slate-900 min-h-screen">
        <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4">
          <p className="text-red-300">{error}</p>
          <button 
            onClick={fetchInsights}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <Layout user={user} signOut={signOut}>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">AI-Powered Insights</h1>
          <p className="text-slate-300">Actionable recommendations to improve profitability and reduce costs</p>
        </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Total Insights</div>
          <div className="text-3xl font-bold text-white">{insights.length}</div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">High Severity</div>
          <div className="text-3xl font-bold text-red-400">{highCount}</div>
          <div className="text-xs text-slate-400 mt-1">Immediate action needed</div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Medium Severity</div>
          <div className="text-3xl font-bold text-yellow-400">{mediumCount}</div>
          <div className="text-xs text-slate-400 mt-1">Review soon</div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">AI Generated</div>
          <div className="text-3xl font-bold text-blue-400">🤖</div>
          <div className="text-xs text-slate-400 mt-1">Smart recommendations</div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="mb-6 flex gap-3 flex-wrap">
        {(['all', 'cost-reduction', 'upsell', 'churn-risk', 'license-optimization', 'budget-alert'] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === type
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 border border-white/10'
            }`}
          >
            {type === 'all' ? 'All Insights' : type.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
            {type !== 'all' && (
              <span className="ml-2 text-xs">
                ({insights.filter(i => i.type === type).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Insights List */}
      <div className="space-y-6">
        {filteredInsights.map((insight) => (
          <div 
            key={insight.insightId} 
            className={`bg-slate-900/50 backdrop-blur-xl border-l-4 rounded-2xl hover:bg-slate-800/50 transition ${
              insight.severity === 'high' ? 'border-red-500' :
              insight.severity === 'medium' ? 'border-yellow-500' : 'border-blue-500'
            }`}
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-start gap-3 flex-1">
                  <span className="text-3xl">{getTypeIcon(insight.type)}</span>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-1">
                      {insight.title}
                    </h3>
                    <p className="text-sm text-slate-300">{insight.description}</p>
                  </div>
                </div>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getSeverityColor(insight.severity)}`}>
                  {insight.severity.toUpperCase()}
                </span>
              </div>

              {/* Impact & Data Source */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 p-4 bg-slate-800/50 border border-white/10 rounded-lg">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Potential Impact</div>
                  <div className="font-semibold text-white">{insight.potentialImpact}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Data Source</div>
                  <div className="font-semibold text-blue-400 capitalize">{insight.dataSource}</div>
                </div>
              </div>

              {/* Recommendation */}
              <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-blue-300 mb-2">💡 Recommended Action</h4>
                <p className="text-sm text-blue-200">{insight.recommendation}</p>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between text-xs text-slate-400">
                <div className="flex items-center gap-4">
                  <span>📊 Data: {insight.dataSource}</span>
                  <span>🤖 AI Generated</span>
                </div>
                <span>{formatTimeAgo(insight.createdAt)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredInsights.length === 0 && (
        <div className="text-center py-12 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl">
          <p className="text-slate-400">
            {filter === 'all' 
              ? 'No insights available yet. The AI is analyzing your data.' 
              : `No ${filter.replace('-', ' ')} insights found.`}
          </p>
        </div>
      )}

      {/* Generate New Insights Button */}
      <div className="mt-8 text-center">
        <button
          onClick={fetchInsights}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg shadow-lg hover:from-blue-700 hover:to-indigo-700 transition"
        >
          🔄 Refresh Insights
        </button>
      </div>
      </div>
    </Layout>
  );
}
