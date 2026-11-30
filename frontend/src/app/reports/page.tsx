'use client';

import { useState, useEffect } from 'react';
import { useAuthenticator } from '@aws-amplify/ui-react';
import api from '@/services/api';
import Layout from '@/components/Layout';

interface Report {
  reportId: string;
  type: string;
  title: string;
  description: string;
  format: string;
  size: string;
  createdAt: string;
  status: string;
  downloadUrl?: string;
}

export default function ReportsPage() {
  const { user, signOut } = useAuthenticator((context) => [context.user]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [selectedType, setSelectedType] = useState<'profitability' | 'budget' | 'software' | 'comprehensive'>('comprehensive');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const data = await api.getReports();
      // Handle both array and object with reports property
      const reportsArray = Array.isArray(data) ? data : (data?.reports || []);
      setReports(reportsArray);
      setError(null);
    } catch (err) {
      setError('Failed to load reports');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async () => {
    try {
      setGenerating(true);
      await api.generateReport(selectedType);
      await fetchReports();
      setError(null);
    } catch (err) {
      setError('Failed to generate report');
      console.error(err);
    } finally {
      setGenerating(false);
    }
  };

  const downloadJSON = async (report: Report) => {
    try {
      // Fetch real data from APIs
      const [clientsData, budgetsData, softwareData, insightsData] = await Promise.all([
        api.getClients(),
        api.getBudgets(),
        api.getSoftware(),
        api.getInsights(),
      ]);

      const clients = Array.isArray(clientsData) ? clientsData : (clientsData.clients || []);
      const budgets = budgetsData.summary || {};
      const software = softwareData.summary || {};
      const insights = Array.isArray(insightsData) ? insightsData : (insightsData.insights || []);

      // Calculate summary from real data
      const totalRevenue = clients.reduce((sum: number, c: unknown) => {
        const client = c as { revenue?: number };
        return sum + (client.revenue || 0);
      }, 0);
      const totalCost = clients.reduce((sum: number, c: unknown) => {
        const client = c as { cost?: number };
        return sum + (client.cost || 0);
      }, 0);
      const netMargin = totalRevenue - totalCost;
      const marginPercent = totalRevenue > 0 ? (netMargin / totalRevenue) * 100 : 0;

      const reportData = {
        reportId: report.reportId,
        title: report.title,
        type: report.type,
        generatedAt: report.createdAt,
        description: report.description,
        summary: {
          totalClients: clients.length,
          totalRevenue,
          totalCost,
          netMargin,
          marginPercent: parseFloat(marginPercent.toFixed(1)),
          budgetUtilization: budgets.overallUtilization || 0,
          licenseSavings: software.totalPotentialSavings || 0
        },
        clients: clients.map((c: { clientId: string; name: string; revenue: number; [key: string]: unknown }) => ({
          name: c.clientName,
          revenue: c.revenue,
          cost: c.cost,
          margin: c.margin,
          status: c.status
        })),
        insights: insights.slice(0, 5).map((i: unknown) => {
          const insight = i as { description?: string; title?: string };
          return insight.description || insight.title || '';
        }),
        recommendations: insights.slice(0, 5).map((i: unknown) => {
          const insight = i as { recommendation?: string };
          return insight.recommendation || '';
        })
      };

      // Create blob and download
      const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${report.reportId}-${report.type}-report.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('Failed to download JSON report');
      console.error(err);
    }
  };

  const downloadPDF = async (report: Report) => {
    try {
      // Fetch real data from APIs
      const [clientsData, budgetsData, softwareData, insightsData] = await Promise.all([
        api.getClients(),
        api.getBudgets(),
        api.getSoftware(),
        api.getInsights(),
      ]);

      const clients = Array.isArray(clientsData) ? clientsData : (clientsData.clients || []);
      const budgets = budgetsData.summary || {};
      const software = softwareData.summary || {};
      const insights = Array.isArray(insightsData) ? insightsData : (insightsData.insights || []);

      // Calculate summary from real data
      const totalRevenue = clients.reduce((sum: number, c: unknown) => {
        const client = c as { revenue?: number };
        return sum + (client.revenue || 0);
      }, 0);
      const totalCost = clients.reduce((sum: number, c: unknown) => {
        const client = c as { cost?: number };
        return sum + (client.cost || 0);
      }, 0);
      const netMargin = totalRevenue - totalCost;
      const marginPercent = totalRevenue > 0 ? (netMargin / totalRevenue) * 100 : 0;

      // Create HTML content for PDF
      const reportContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>${report.title}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
            h1 { color: #1e40af; border-bottom: 3px solid #3b82f6; padding-bottom: 10px; }
            h2 { color: #2563eb; margin-top: 30px; }
            h3 { color: #3b82f6; margin-top: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
            .summary { background: #f0f9ff; padding: 20px; border-radius: 8px; border-left: 4px solid #3b82f6; margin: 20px 0; }
            .metric { display: inline-block; margin: 10px 20px 10px 0; }
            .metric-label { font-size: 12px; color: #6b7280; text-transform: uppercase; }
            .metric-value { font-size: 24px; font-weight: bold; color: #1e40af; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th { background: #3b82f6; color: white; padding: 12px; text-align: left; }
            td { padding: 10px; border-bottom: 1px solid #e5e7eb; }
            tr:hover { background: #f9fafb; }
            .insight { background: #fef3c7; padding: 15px; margin: 10px 0; border-radius: 6px; border-left: 4px solid #f59e0b; }
            .recommendation { background: #d1fae5; padding: 15px; margin: 10px 0; border-radius: 6px; border-left: 4px solid #10b981; }
            .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #e5e7eb; font-size: 12px; color: #6b7280; text-align: center; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="margin:0; color: white; border: none;">📊 ${report.title}</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">${report.description}</p>
            <p style="margin: 10px 0 0 0; opacity: 0.8;">Generated: ${formatDate(report.createdAt)}</p>
          </div>

          <div class="summary">
            <h2 style="margin-top: 0;">Executive Summary</h2>
            <div class="metric">
              <div class="metric-label">Total Revenue</div>
              <div class="metric-value">$${totalRevenue.toLocaleString()}</div>
            </div>
            <div class="metric">
              <div class="metric-label">Net Margin</div>
              <div class="metric-value">$${netMargin.toLocaleString()}</div>
            </div>
            <div class="metric">
              <div class="metric-label">Margin %</div>
              <div class="metric-value">${marginPercent.toFixed(1)}%</div>
            </div>
            <div class="metric">
              <div class="metric-label">Budget Utilization</div>
              <div class="metric-value">${(budgets.overallUtilization || 0).toFixed(1)}%</div>
            </div>
            <div class="metric">
              <div class="metric-label">License Savings</div>
              <div class="metric-value">$${(software.totalPotentialSavings || 0).toLocaleString()}</div>
            </div>
          </div>

          <h2>📈 Client Performance</h2>
          <table>
            <thead>
              <tr>
                <th>Client Name</th>
                <th>Revenue</th>
                <th>Cost</th>
                <th>Margin</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${clients.map((c: { clientId: string; name: string; revenue: number; [key: string]: unknown }) => `
                <tr>
                  <td>${c.clientName || 'Unknown'}</td>
                  <td>$${(c.revenue || 0).toLocaleString()}</td>
                  <td>$${(c.cost || 0).toLocaleString()}</td>
                  <td>$${(c.margin || 0).toLocaleString()}</td>
                  <td>${c.status || 'Unknown'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <h2>💡 Key Insights</h2>
          ${insights.slice(0, 5).map((i: unknown, idx: number) => {
            const insight = i as { description?: string; title?: string };
            return `
              <div class="insight">
                <strong>${idx + 1}.</strong> ${insight.description || insight.title || 'N/A'}
              </div>
            `;
          }).join('')}

          <h2>🎯 Recommendations</h2>
          ${insights.slice(0, 5).map((i: unknown, idx: number) => {
            const insight = i as { recommendation?: string };
            return `
              <div class="recommendation">
                <strong>${idx + 1}.</strong> ${insight.recommendation || 'N/A'}
              </div>
            `;
          }).join('')}

          <div class="footer">
            <p><strong>ProfitPilot</strong> - AI-Powered Business Intelligence Platform</p>
            <p>Report ID: ${report.reportId} | Type: ${report.type.toUpperCase()}</p>
            <p>This is an automated report. For questions, contact your system administrator.</p>
          </div>
        </body>
        </html>
      `;

      // Create a new window for printing
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(reportContent);
        printWindow.document.close();
        
        // Wait for content to load then print
        printWindow.onload = () => {
          setTimeout(() => {
            printWindow.print();
          }, 250);
        };
      }
    } catch (err) {
      setError('Failed to generate PDF report');
      console.error(err);
    }
  };

  const getReportIcon = (type: string) => {
    switch (type) {
      case 'profitability': return '💰';
      case 'budget': return '📊';
      case 'software': return '💻';
      case 'comprehensive': return '📈';
      default: return '📄';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'generating': return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'failed': return 'bg-red-500/20 text-red-300 border-red-500/30';
      default: return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto"></div>
          <p className="mt-4 text-slate-300">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <Layout user={user} signOut={signOut}>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Reports</h1>
          <p className="text-slate-300">Generate and download comprehensive PDF reports</p>
        </div>

      {error && (
        <div className="mb-6 bg-red-500/20 border border-red-500/30 rounded-lg p-4">
          <p className="text-red-300">{error}</p>
        </div>
      )}

      {/* Generate New Report Section */}
      <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-8 mb-8">
        <h2 className="text-2xl font-bold text-white mb-4">📝 Generate New Report</h2>
        <p className="text-slate-300 mb-6">
          Create comprehensive reports with insights, data, and recommendations. Download as PDF or JSON.
        </p>

        {/* Report Type Selection */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {([
            { type: 'profitability', label: 'Client Profitability', desc: 'Revenue & margin analysis' },
            { type: 'budget', label: 'Budget Analysis', desc: 'Departmental spending' },
            { type: 'software', label: 'Software Optimization', desc: 'License utilization' },
            { type: 'comprehensive', label: 'Comprehensive', desc: 'All metrics combined' }
          ] as const).map((option) => (
            <button
              key={option.type}
              onClick={() => setSelectedType(option.type)}
              className={`p-4 rounded-lg border-2 transition text-left ${
                selectedType === option.type
                  ? 'border-blue-400 bg-blue-500/20'
                  : 'border-white/20 bg-slate-800/50 hover:border-blue-400/50'
              }`}
            >
              <div className="text-2xl mb-2">{getReportIcon(option.type)}</div>
              <div className="font-semibold text-white mb-1">{option.label}</div>
              <div className="text-xs text-slate-400">{option.desc}</div>
            </button>
          ))}
        </div>

        <button
          onClick={generateReport}
          disabled={generating}
          className={`w-full md:w-auto px-8 py-4 rounded-lg font-semibold text-white shadow-lg transition ${
            generating
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
          }`}
        >
          {generating ? (
            <span className="flex items-center justify-center gap-2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              Generating Report...
            </span>
          ) : (
            '🚀 Generate Report'
          )}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Total Reports</div>
          <div className="text-3xl font-bold text-white">{reports.length}</div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Ready to Download</div>
          <div className="text-3xl font-bold text-green-400">
            {reports.filter(r => r.status === 'ready').length}
          </div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Total Size</div>
          <div className="text-3xl font-bold text-blue-400">
            {reports.reduce((sum, r) => {
              const sizeStr = typeof r.size === 'string' ? r.size : String(r.size || '0');
              const size = parseFloat(sizeStr.replace(/[^0-9.]/g, '') || '0');
              return sum + size;
            }, 0).toFixed(1)} KB
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-white/10 bg-slate-800/50">
          <h3 className="text-lg font-semibold text-white">Recent Reports</h3>
        </div>
        <div className="divide-y divide-white/10">
          {reports.map((report) => (
            <div key={report.reportId} className="p-6 hover:bg-slate-800/50 transition">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <span className="text-4xl">{getReportIcon(report.type)}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-bold text-white">{report.title}</h4>
                      <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(report.status)}`}>
                        {report.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 mb-3">{report.description}</p>
                    <div className="flex items-center gap-6 text-sm text-slate-400">
                      <span key={`date-${report.reportId}`}>📅 {formatDate(report.createdAt)}</span>
                      <span key={`format-${report.reportId}`}>📄 {report.format?.toUpperCase()}</span>
                      <span key={`size-${report.reportId}`}>💾 {report.size}</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  {report.status === 'ready' && (
                    <>
                      <button
                        onClick={() => downloadPDF(report)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium text-sm"
                      >
                        � PDF
                      </button>
                      <button
                        onClick={() => downloadJSON(report)}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium text-sm"
                      >
                        📊 JSON
                      </button>
                    </>
                  )}
                  {report.status === 'generating' && (
                    <div className="px-4 py-2 bg-slate-700/50 text-slate-300 rounded-lg text-sm flex items-center gap-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-slate-300"></div>
                      Processing...
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {reports.length === 0 && (
        <div className="text-center py-12 bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl">
          <div className="text-6xl mb-4">📊</div>
          <p className="text-slate-400 mb-4">No reports generated yet</p>
          <p className="text-sm text-slate-500">Click "Generate Report" above to create your first report</p>
        </div>
      )}

      {/* Report Info */}
      <div className="mt-8 bg-blue-500/20 border border-blue-500/30 backdrop-blur-xl rounded-2xl p-6">
        <h3 className="font-semibold text-blue-300 mb-3">ℹ️ About Reports</h3>
        <ul className="space-y-2 text-sm text-blue-200">
          <li>• <strong>PDF Format:</strong> Professional formatted report perfect for presentations and printing</li>
          <li>• <strong>JSON Format:</strong> Structured data for easy integration, analysis, and automation</li>
          <li>• Comprehensive reports include all metrics, insights, and actionable recommendations</li>
          <li>• All reports include executive summary with key business metrics and trends</li>
        </ul>
      </div>
      </div>
    </Layout>
  );
}
