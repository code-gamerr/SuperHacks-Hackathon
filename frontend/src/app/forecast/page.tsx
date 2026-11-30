'use client';

import { useState, useEffect } from 'react';
import { useAuthenticator } from '@aws-amplify/ui-react';
import api from '@/services/api';
import Layout from '@/components/Layout';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface ForecastData {
  month: string;
  predicted: number;
  lower: number;
  upper: number;
  confidence: number;
}

export default function ForecastPage() {
  const { user, signOut } = useAuthenticator((context) => [context.user]);
  const [forecast, setForecast] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [timeframe, setTimeframe] = useState<'3' | '6' | '12'>('6');

  useEffect(() => {
    fetchForecast();
  }, [timeframe]);

  const fetchForecast = async () => {
    try {
      setLoading(true);
      console.log('Fetching forecast for timeframe:', timeframe);
      const data = await api.getForecast('spending', parseInt(timeframe));
      console.log('=== FORECAST RESPONSE ===');
      console.log('Full data:', JSON.stringify(data, null, 2));
      console.log('Has forecast?', !!data?.forecast);
      console.log('Has historical?', !!data?.historical);
      console.log('Has message?', data?.message);
      
      // Transform the backend response to match frontend expectations
      if (data?.forecast && Array.isArray(data.forecast)) {
        console.log('Transforming forecast array, length:', data.forecast.length);
        data.predictions = data.forecast.map((f: { month: string; predicted: number; confidence: { low: number; high: number }; [key: string]: unknown }) => ({
          month: f.month,
          predicted: f.predicted,
          upper: f.upperBound,
          lower: f.lowerBound,
          confidence: f.confidence
        }));
        console.log('Predictions created:', data.predictions);
      } else {
        console.log('No forecast array found or invalid format');
      }
      
      setForecast(data);
      setError(null);
    } catch (err) {
      setError('Failed to load forecast data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const chartData = forecast ? {
    labels: forecast.predictions?.map((p: ForecastData) => p.month) || [],
    datasets: [
      {
        label: 'Predicted Spending',
        data: forecast.predictions?.map((p: ForecastData) => p.predicted) || [],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 7,
      },
      {
        label: 'Upper Bound (95% Confidence)',
        data: forecast.predictions?.map((p: ForecastData) => p.upper) || [],
        borderColor: 'rgba(239, 68, 68, 0.5)',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        tension: 0.4,
        pointRadius: 0,
      },
      {
        label: 'Lower Bound (95% Confidence)',
        data: forecast.predictions?.map((p: ForecastData) => p.lower) || [],
        borderColor: 'rgba(34, 197, 94, 0.5)',
        backgroundColor: 'transparent',
        borderDash: [5, 5],
        tension: 0.4,
        pointRadius: 0,
      },
    ],
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: `${timeframe} Month Spending Forecast`,
        font: {
          size: 16,
          weight: 'bold' as const,
        },
      },
      tooltip: {
        mode: 'index' as const,
        intersect: false,
        callbacks: {
          label: function(context: any) // eslint-disable-line {
      const _error = err as { response?: { data?: { message?: string } }; message?: string };
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += '$' + context.parsed.y.toLocaleString();
            }
            return label;
          }
        }
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: function(value: any) // eslint-disable-line {
      const _error = err as { response?: { data?: { message?: string } }; message?: string };
            return '$' + value.toLocaleString();
          }
        }
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto"></div>
          <p className="mt-4 text-slate-300">Generating forecast...</p>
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
            onClick={fetchForecast}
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
          <h1 className="text-3xl font-bold text-white mb-2">Spending Forecast</h1>
          <p className="text-slate-300">AI-powered predictions for future spending trends</p>
        </div>

      {/* Timeframe Selection */}
      <div className="mb-6 flex gap-3">
        {(['3', '6', '12'] as const).map((months) => (
          <button
            key={months}
            onClick={() => setTimeframe(months)}
            className={`px-6 py-3 rounded-lg text-sm font-medium transition-all ${
              timeframe === months
                ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                : 'bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 border border-white/10'
            }`}
          >
            {months} Months
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Current Month</div>
          <div className="text-3xl font-bold text-white">
            ${forecast?.historical?.[forecast.historical.length - 1]?.spending?.toLocaleString() || '0'}
          </div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Predicted Next Month</div>
          <div className="text-3xl font-bold text-blue-400">
            ${forecast?.predictions?.[0]?.predicted?.toLocaleString() || '0'}
          </div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Expected Change</div>
          <div className={`text-3xl font-bold ${
            parseFloat(forecast?.analysis?.trendPercent || '0') >= 0 ? 'text-red-400' : 'text-green-400'
          }`}>
            {forecast?.analysis?.trendPercent || '+0%'}
          </div>
        </div>
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="text-sm text-slate-400 mb-1">Confidence</div>
          <div className="text-3xl font-bold text-green-400">
            {forecast?.predictions?.[0]?.confidence || '0'}%
          </div>
        </div>
      </div>

      {/* Forecast Chart */}
      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-8">
        <div className="h-96">
          {chartData && <Line data={chartData} options={chartOptions} />}
        </div>
      </div>

      {/* Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Trend Analysis */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">📈 Trend Analysis</h3>
          <div className="space-y-3">
            {forecast?.analysis?.trend === 'increasing' && (
              <div className="flex items-start gap-3 p-3 bg-red-500/20 border border-red-500/30 rounded-lg">
                <span className="text-2xl">⬆️</span>
                <div>
                  <p className="font-semibold text-red-300">Upward Trend Detected</p>
                  <p className="text-sm text-red-400">
                    Spending is projected to increase by {forecast?.analysis?.trendPercent || '0%'} 
                    over the next {timeframe} months.
                  </p>
                </div>
              </div>
            )}
            {forecast?.analysis?.trend === 'decreasing' && (
              <div className="flex items-start gap-3 p-3 bg-green-500/20 border border-green-500/30 rounded-lg">
                <span className="text-2xl">⬇️</span>
                <div>
                  <p className="font-semibold text-green-300">Downward Trend Detected</p>
                  <p className="text-sm text-green-400">
                    Spending is projected to decrease by {forecast?.analysis?.trendPercent || '0%'} 
                    over the next {timeframe} months.
                  </p>
                </div>
              </div>
            )}
            {forecast?.analysis?.trend === 'stable' && (
              <div className="flex items-start gap-3 p-3 bg-blue-500/20 border border-blue-500/30 rounded-lg">
                <span className="text-2xl">➡️</span>
                <div>
                  <p className="font-semibold text-blue-300">Stable Trend</p>
                  <p className="text-sm text-blue-400">
                    Spending is expected to remain relatively stable over the forecast period.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">🎯 Key Metrics</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-slate-400">Data Points</span>
                <span className="font-semibold text-white">
                  {forecast?.analysis?.dataPoints || '0'}
                </span>
              </div>
              <div className="w-full bg-slate-700/50 rounded-full h-2">
                <div
                  className="bg-blue-500 h-2 rounded-full"
                  style={{ width: `${Math.min((forecast?.analysis?.dataPoints || 0) * 10, 100)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-slate-400">Model Confidence</span>
                <span className="font-semibold text-white">
                  {forecast?.predictions?.[0]?.confidence || '0'}%
                </span>
              </div>
              <div className="w-full bg-slate-700/50 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${forecast?.predictions?.[0]?.confidence || 0}%` }}
                />
              </div>
            </div>
            <div className="pt-4 border-t border-white/10">
              <p className="text-xs text-slate-400">
                📊 Model: {forecast?.model?.type || 'Linear Regression'}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                📈 Avg Monthly Spending: ${forecast?.analysis?.averageMonthlySpending?.toLocaleString() || '0'}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                🔄 Last updated: {new Date().toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {forecast?.recommendations && forecast.recommendations.length > 0 && (
        <div className="mt-6 bg-gradient-to-r from-blue-500/20 to-purple-500/20 backdrop-blur-xl border border-blue-500/30 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">💡 AI Recommendations</h3>
          <div className="space-y-3">
            {forecast.recommendations.map((rec: string, idx: number) => (
              <div key={idx} className="flex items-start gap-3">
                <span className="text-blue-400 font-bold">{idx + 1}.</span>
                <p className="text-slate-300">{rec}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      </div>
    </Layout>
  );
}
