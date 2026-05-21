import React, { useState, useEffect } from 'react';
import ProgressDashboard from '../components/progress/ProgressDashboard';
import SCurveChart from '../components/progress/SCurveChart';
import EarnedValueChart from '../components/progress/EarnedValueChart';
import InflationPanel from '../components/progress/InflationPanel';
import ProductivityChart from '../components/progress/ProductivityChart';
import TimelineView from '../components/progress/TimelineView';
import ExecutiveReport from '../components/progress/ExecutiveReport';
import AIAnalysis from '../components/progress/AIAnalysis';
import './ProgressAnalysisPage.css';

const TABS = [
  { id: 'dashboard',    label: 'לוח בקרה',         icon: '📊' },
  { id: 'scurve',       label: 'עקומת S',           icon: '📈' },
  { id: 'earnedvalue',  label: 'Earned Value',      icon: '💰' },
  { id: 'inflation',    label: 'זיהוי מניפולציות', icon: '🔍' },
  { id: 'productivity', label: 'פרודוקטיביות',      icon: '⚡' },
  { id: 'timeline',     label: 'Timeline',           icon: '🗓️' },
  { id: 'ai',           label: 'ניתוח AI',           icon: '🤖' },
  { id: 'report',       label: 'דו"ח מנהלים',       icon: '📋' }
];

export default function ProgressAnalysisPage() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [analysis, setAnalysis]   = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);

  useEffect(() => {
    fetch('/api/progress/project')
      .then(r => {
        if (!r.ok) throw new Error(`שגיאת שרת: ${r.status}`);
        return r.json();
      })
      .then(data => { setAnalysis(data); setLoading(false); })
      .catch(err => { setError(err.message); setLoading(false); });
  }, []);

  if (loading) return (
    <div className="progress-page loading-state">
      <div className="loading-spinner" />
      <p>טוען נתוני ניתוח התקדמות…</p>
    </div>
  );

  if (error) return (
    <div className="progress-page error-state">
      <div className="error-icon">⚠</div>
      <h2>שגיאה בטעינת הנתונים</h2>
      <p>{error}</p>
    </div>
  );

  if (!analysis) return null;

  const {
    projectInfo, summary, sCurveData, snapshotAnalyses,
    inflation, productivityAnalysis, earnedValueSeries,
    paperProgress, forecast, aiInsights, baselineActivities
  } = analysis;

  const healthColor = summary.healthScore >= 70 ? '#2ecc71' : summary.healthScore >= 50 ? '#f39c12' : '#e74c3c';

  return (
    <div className="progress-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-top">
          <div>
            <h1>ניתוח התקדמות פרויקט</h1>
            <div className="page-subtitle">
              Progress Integrity &amp; Earned Value Analysis Engine
            </div>
          </div>
          <div className="health-badge-large" style={{ borderColor: healthColor }}>
            <div style={{ color: healthColor, fontSize: 28, fontWeight: 800 }}>
              {summary.healthScore}
            </div>
            <div style={{ color: healthColor, fontSize: 11 }}>ציון בריאות</div>
          </div>
        </div>

        <div className="page-header-meta">
          <span className="meta-chip">📁 {projectInfo.name}</span>
          <span className="meta-chip">🏗 {projectInfo.contractor}</span>
          <span className="meta-chip">
            🗓 מתוכנן: {new Date(projectInfo.plannedEndDate).toLocaleDateString('he-IL')}
          </span>
          {forecast && forecast.delayDays > 0 && (
            <span className="meta-chip meta-chip-alert">
              ⏱ עיכוב חזוי: {forecast.delayDays} ימים
            </span>
          )}
          {inflation && inflation.inflationIndex > 1.01 && (
            <span className="meta-chip meta-chip-alert">
              📈 ניפוח: ×{inflation.inflationIndex.toFixed(3)}
            </span>
          )}
        </div>
      </div>

      {/* Tab Bar */}
      <div className="tab-bar">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="tab-content">
        {activeTab === 'dashboard' && (
          <ProgressDashboard summary={summary} projectInfo={projectInfo} />
        )}
        {activeTab === 'scurve' && (
          <SCurveChart sCurveData={sCurveData} inflation={inflation} />
        )}
        {activeTab === 'earnedvalue' && (
          <EarnedValueChart earnedValueSeries={earnedValueSeries} />
        )}
        {activeTab === 'inflation' && (
          <InflationPanel inflation={inflation} paperProgress={paperProgress} />
        )}
        {activeTab === 'productivity' && (
          <ProductivityChart productivityAnalysis={productivityAnalysis} />
        )}
        {activeTab === 'timeline' && (
          <TimelineView
            snapshots={snapshotAnalyses}
            inflation={inflation}
            productivityAnalysis={productivityAnalysis}
            paperProgress={paperProgress}
          />
        )}
        {activeTab === 'ai' && (
          <AIAnalysis aiInsights={aiInsights} summary={summary} />
        )}
        {activeTab === 'report' && (
          <ExecutiveReport
            summary={summary}
            projectInfo={projectInfo}
            inflation={inflation}
            forecast={forecast}
            earnedValueSeries={earnedValueSeries}
            paperProgress={paperProgress}
          />
        )}
      </div>
    </div>
  );
}
