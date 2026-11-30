'use client';

import { useState, useEffect } from 'react';
import { useAuthenticator } from '@aws-amplify/ui-react';
import api from '@/services/api';
import Layout from '@/components/Layout';

interface Client {
  clientId: string;
  clientName: string;
  revenue: number;
  cost: number;
  margin: number;
  marginPercent: number;
  industry: string;
  status: string;
  createdAt: string;
}

export default function ClientsPage() {
  const { user, signOut } = useAuthenticator((context) => [context.user]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'revenue' | 'margin' | 'marginPercent'>('marginPercent');

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      setLoading(true);
      console.log('Fetching clients...');
      const data = await api.getClients();
      console.log('Clients data received:', data);
      
      // Handle both array and object with clients property
      const clientsArray = Array.isArray(data) ? data : (data?.clients || []);
      console.log('Parsed clients array:', clientsArray);
      
      setClients(clientsArray);
      setError(null);
      } catch (err: unknown) {
      console.error('Full error object:', err);
      const error = err as { response?: { data?: { message?: string } }; message?: string };
      console.error('Error response:', error.response);
      const errorMsg = error.response?.data?.message || error.message || 'Failed to load clients';
      setError(`Failed to load clients: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const sortedClients = [...clients].sort((a, b) => b[sortBy] - a[sortBy]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500/20 text-green-400 border border-green-500/30';
      case 'at-risk': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      case 'churned': return 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
      default: return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
    }
  };

  const getMarginColor = (percent: number) => {
    if (percent >= 40) return 'text-green-400 font-bold';
    if (percent >= 25) return 'text-blue-400';
    if (percent >= 15) return 'text-amber-400';
    return 'text-red-400 font-bold';
  };

  const totalRevenue = clients.reduce((sum, c) => sum + c.revenue, 0);
  const totalMargin = clients.reduce((sum, c) => sum + c.margin, 0);
  const avgMarginPercent = clients.length > 0 
    ? (totalMargin / totalRevenue * 100) 
    : 0;

  if (loading) {
    return (
      <Layout user={user} signOut={signOut}>
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-slate-400">Loading clients...</p>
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
              onClick={fetchClients}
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
          <h1 className="text-3xl font-bold text-white mb-2">Client Profitability</h1>
          <p className="text-slate-400">Track revenue, costs, and profit margins per client</p>
        </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Total Clients</div>
          <div className="text-3xl font-bold text-white">{clients.length}</div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Total Revenue</div>
          <div className="text-3xl font-bold text-green-400">
            ${totalRevenue.toLocaleString()}
          </div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Total Margin</div>
          <div className="text-3xl font-bold text-blue-400">
            ${totalMargin.toLocaleString()}
          </div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Avg Margin %</div>
          <div className={`text-3xl font-bold ${getMarginColor(avgMarginPercent)}`}>
            {avgMarginPercent.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Sort Controls */}
      <div className="mb-6 flex items-center gap-4">
        <span className="text-sm text-slate-400">Sort by:</span>
        <div className="flex gap-2">
          {(['revenue', 'margin', 'marginPercent'] as const).map((field) => (
            <button
              key={field}
              onClick={() => setSortBy(field)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                sortBy === field
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                  : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 border border-white/10'
              }`}
            >
              {field === 'marginPercent' ? 'Margin %' : field.charAt(0).toUpperCase() + field.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Clients Table */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/10">
            <thead className="bg-slate-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Client
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Industry
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Revenue
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Cost
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Margin
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Margin %
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="bg-slate-900/30 divide-y divide-white/10">
              {sortedClients.map((client) => (
                <tr key={client.clientId} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-white">{client.clientName}</div>
                    <div className="text-sm text-slate-400">{client.clientId}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {client.industry}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium text-white">
                    ${client.revenue.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-slate-300">
                    ${client.cost.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-semibold text-blue-400">
                    ${client.margin.toLocaleString()}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-right text-sm font-bold ${getMarginColor(client.marginPercent)}`}>
                    {client.marginPercent.toFixed(1)}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(client.status)}`}>
                      {client.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {clients.length === 0 && (
        <div className="text-center py-12 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl">
          <p className="text-slate-400">No clients found. Add some clients to get started.</p>
        </div>
      )}
      </div>
    </Layout>
  );
}
