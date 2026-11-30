'use client';

interface Insight {
  insightId: string;
  type: string;
  severity: 'low' | 'medium' | 'high';
  title: string;
  description: string;
  recommendation: string;
  potentialImpact: string;
}

interface InsightsListProps {
  insights: Insight[];
}

export default function InsightsList({ insights }: InsightsListProps) {
  if (!insights || insights.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400">
        <p>No insights available. Generate insights to see recommendations.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {insights.slice(0, 5).map((insight) => (
        <div
          key={insight.insightId}
          className={`p-4 rounded-lg border-l-4 bg-slate-800/50 backdrop-blur-sm border border-white/10 ${
            getSeverityBorderClass(insight.severity)
          }`}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center mb-2">
                <span className="text-xl mr-2">
                  {getTypeIcon(insight.type)}
                </span>
                <h4 className="text-white font-medium text-base">{insight.title}</h4>
              </div>
              <p className="text-slate-300 mb-2 text-sm leading-relaxed">
                {insight.description}
              </p>
              <p className="text-slate-400 text-sm">
                <strong className="text-slate-300">Impact:</strong> {insight.potentialImpact}
              </p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              getSeverityBadgeClass(insight.severity)
            }`}>
              {insight.severity.toUpperCase()}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function _getSeverityColor(severity: string): string {
  switch (severity) {
    case 'high':
      return '#ef4444';
    case 'medium':
      return '#f59e0b';
    case 'low':
      return '#10b981';
    default:
      return '#6b7280';
  }
}

function _getSeverityBgColor(severity: string): string {
  switch (severity) {
    case 'high':
      return '#fee2e2';
    case 'medium':
      return '#fef3c7';
    case 'low':
      return '#d1fae5';
    default:
      return '#f3f4f6';
  }
}

function getSeverityBorderClass(severity: string): string {
  switch (severity) {
    case 'high':
      return 'border-l-red-500';
    case 'medium':
      return 'border-l-amber-500';
    case 'low':
      return 'border-l-emerald-500';
    default:
      return 'border-l-slate-500';
  }
}

function getSeverityBadgeClass(severity: string): string {
  switch (severity) {
    case 'high':
      return 'bg-red-500/20 text-red-400 border border-red-500/30';
    case 'medium':
      return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
    case 'low':
      return 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
    default:
      return 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
  }
}

function getTypeIcon(type: string): string {
  switch (type) {
    case 'churn-risk':
      return '⚠️';
    case 'upsell':
      return '🚀';
    case 'cost-reduction':
      return '💰';
    case 'license-optimization':
      return '💾';
    case 'budget-alert':
      return '📊';
    default:
      return '💡';
  }
}
