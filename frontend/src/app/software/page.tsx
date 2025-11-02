'use client';

import { useState, useEffect } from 'react';
import { useAuthenticator } from '@aws-amplify/ui-react';
import api from '@/services/api';
import Layout from '@/components/Layout';

interface Software {
  softwareId: string;
  clientId: string;
  softwareName: string;
  vendor: string;
  licensesTotal: number;
  licensesUsed: number;
  licensesAvailable: number;
  utilizationPercent: number;
  costPerLicense: number;
  totalCost: number;
  potentialSavings: number;
  renewalDate: string;
  status: string;
}

export default function SoftwarePage() {
  const { user, signOut } = useAuthenticator((context) => [context.user]);
  const [software, setSoftware] = useState<Software[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'under-utilized' | 'over-utilized' | 'optimized'>('all');

  useEffect(() => {
    fetchSoftware();
  }, []);

  const fetchSoftware = async () => {
    try {
      setLoading(true);
      const data = await api.getSoftware();
      setSoftware(data);
      setError(null);
    } catch (err) {
      setError('Failed to load software licenses');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredSoftware = filter === 'all' 
    ? software 
    : software.filter(s => s.status === filter);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'optimized': return 'bg-green-500/20 text-green-400 border border-green-500/30';
      case 'under-utilized': return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
      case 'over-utilized': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
    }
  };

  const getUtilizationColor = (percent: number) => {
    if (percent >= 95) return 'bg-gradient-to-r from-red-500 to-pink-500';
    if (percent >= 80) return 'bg-gradient-to-r from-green-500 to-emerald-500';
    if (percent >= 60) return 'bg-gradient-to-r from-amber-500 to-orange-500';
    return 'bg-gradient-to-r from-orange-500 to-red-500';
  };

  const totalCost = software.reduce((sum, s) => sum + s.totalCost, 0);
  const totalSavings = software.reduce((sum, s) => sum + s.potentialSavings, 0);
  const totalLicenses = software.reduce((sum, s) => sum + s.licensesTotal, 0);
  const totalUsed = software.reduce((sum, s) => sum + s.licensesUsed, 0);
  const avgUtilization = totalLicenses > 0 ? (totalUsed / totalLicenses * 100) : 0;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const getDaysUntilRenewal = (dateString: string) => {
    const renewal = new Date(dateString);
    const today = new Date();
    const days = Math.ceil((renewal.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return days;
  };

  if (loading) {
    return (
      <Layout user={user} signOut={signOut}>
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-slate-400">Loading software licenses...</p>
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
              onClick={fetchSoftware}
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
          <h1 className="text-3xl font-bold text-white mb-2">Software License Management</h1>
          <p className="text-slate-400">Monitor software licenses and optimize usage across your organization</p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Total Cost/Month</div>
          <div className="text-3xl font-bold text-white">
            ${totalCost.toLocaleString()}
          </div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Potential Savings</div>
          <div className="text-3xl font-bold text-green-400">
            ${totalSavings.toLocaleString()}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {((totalSavings / totalCost) * 100).toFixed(1)}% reduction possible
          </div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Total Licenses</div>
          <div className="text-3xl font-bold text-blue-400">{totalLicenses}</div>
          <div className="text-xs text-slate-500 mt-1">{totalUsed} in use</div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Avg Utilization</div>
          <div className={`text-3xl font-bold ${
            avgUtilization >= 80 ? 'text-green-400' : 
            avgUtilization >= 60 ? 'text-amber-400' : 'text-red-400'
          }`}>
            {avgUtilization.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="mb-6 flex gap-3">
        {(['all', 'under-utilized', 'over-utilized', 'optimized'] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === status
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 border border-white/10'
            }`}
          >
            {status === 'all' ? 'All' : status.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
            {status !== 'all' && (
              <span className="ml-2 text-xs">
                ({software.filter(s => s.status === status).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Software Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredSoftware.map((sw) => {
          const daysUntilRenewal = getDaysUntilRenewal(sw.renewalDate);
          const renewalUrgent = daysUntilRenewal <= 30;

          return (
            <div key={sw.softwareId} className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 hover:bg-slate-800/50 transition-all">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white">{sw.softwareName}</h3>
                  <p className="text-sm text-slate-400">{sw.vendor}</p>
                </div>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(sw.status)}`}>
                  {sw.status.replace('-', ' ')}
                </span>
              </div>

              {/* License Usage */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-400">License Usage</span>
                  <span className="font-medium text-white">
                    {sw.licensesUsed} / {sw.licensesTotal} ({sw.utilizationPercent.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all ${getUtilizationColor(sw.utilizationPercent)}`}
                    style={{ width: `${sw.utilizationPercent}%` }}
                  />
                </div>
              </div>

              {/* Cost Details */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <div className="text-xs text-slate-400 mb-1">Cost per License</div>
                  <div className="text-lg font-semibold text-white">
                    ${sw.costPerLicense}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">Total Cost/Month</div>
                  <div className="text-lg font-semibold text-blue-400">
                    ${sw.totalCost.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Potential Savings */}
              {sw.potentialSavings > 0 && (
                <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-3 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-green-400">
                      💰 Potential Savings
                    </span>
                    <span className="text-lg font-bold text-green-400">
                      ${sw.potentialSavings}/mo
                    </span>
                  </div>
                  <p className="text-xs text-green-300 mt-1">
                    Remove {sw.licensesAvailable} unused licenses
                  </p>
                </div>
              )}

              {/* Renewal Info */}
              <div className={`p-3 rounded-lg border ${
                renewalUrgent ? 'bg-red-500/20 border-red-500/30' : 'bg-slate-800/50 border-white/10'
              }`}>
                <div className="flex justify-between items-center">
                  <span className={`text-sm font-medium ${renewalUrgent ? 'text-red-400' : 'text-slate-300'}`}>
                    {renewalUrgent ? '⚠️ Renewal Soon' : '📅 Renewal Date'}
                  </span>
                  <span className={`text-sm font-bold ${renewalUrgent ? 'text-red-300' : 'text-slate-300'}`}>
                    {formatDate(sw.renewalDate)}
                  </span>
                </div>
                <p className={`text-xs mt-1 ${renewalUrgent ? 'text-red-300' : 'text-slate-400'}`}>
                  {daysUntilRenewal} days remaining
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {filteredSoftware.length === 0 && (
        <div className="text-center py-12 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl">
          <p className="text-slate-400">
            {filter === 'all' 
              ? 'No software licenses found.' 
              : `No ${filter.replace('-', ' ')} licenses found.`}
          </p>
        </div>
      )}
      </div>
    </Layout>
  );
}
