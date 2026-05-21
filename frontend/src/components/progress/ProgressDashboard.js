import React from 'react';
import './progress.css';

function KpiCard({ title, value, sub, color, icon, alert }) {
  return (
    <div className={`kpi-card ${alert ? 'kpi-alert' : ''}`} style={{ borderTop: `4px solid ${color}` }}>
      <div className="kpi-icon">{icon}</div>
      <div className="kpi-body">
        <div className="kpi-title">{title}</div>
        <div className="kpi-value" style={{ color }}>{value}</div>
        {sub && <div className="kpi-sub">{sub}</div>}
      </div>
    </div>
  );
}

function healthColor(score) {
  if (score >= 70) return '#2ecc71';
  if (score >= 50) return '#f39c12';
  return '#e74c3c';
}

function spiColor(spi) {
  if (spi >= 0.95) return '#2ecc71';
  if (spi >= 0.80) return '#f39c12';
  return '#e74c3c';
}

export default function ProgressDashboard({ summary, projectInfo }) {
  if (!summary || !projectInfo) return null;

  const {
    plannedProgress, reportedProgress, realProgress, criticalProgress,
    nonCriticalProgress, inflationIndex, productivityIndex, healthScore,
    delayDays, estimatedEndDate
  } = summary;

  const inflationPct = ((inflationIndex - 1) * 100).toFixed(1);
  const paperGap = (nonCriticalProgress - criticalProgress).toFixed(1);
  const delayMonths = (delayDays / 30).toFixed(1);

  const plannedEnd = new Date(projectInfo.plannedEndDate).toLocaleDateString('he-IL');
  const estEnd    = new Date(estimatedEndDate).toLocaleDateString('he-IL');

  return (
    <div className="dashboard-section">
      <div className="section-header">
        <h2>לוח בקרה – מדדי ביצוע</h2>
        <div className="project-meta">
          <span>{projectInfo.name}</span>
          <span>|</span>
          <span>קבלן: {projectInfo.contractor}</span>
          <span>|</span>
          <span>פרויקט: {projectInfo.id}</span>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiCard
          title="התקדמות מתוכננת"
          value={`${plannedProgress.toFixed(1)}%`}
          sub="לפי לוח זמנים בסיסי"
          color="#3498db"
          icon="📅"
        />
        <KpiCard
          title="התקדמות מדווחת"
          value={`${reportedProgress.toFixed(1)}%`}
          sub="דיווח קבלן (כולל ניפוח)"
          color="#9b59b6"
          icon="📋"
          alert={reportedProgress > plannedProgress + 3}
        />
        <KpiCard
          title="התקדמות אמיתית"
          value={`${realProgress.toFixed(1)}%`}
          sub="מנורמל לבסיס המקורי"
          color={realProgress >= plannedProgress - 3 ? '#2ecc71' : '#e74c3c'}
          icon="🎯"
          alert={realProgress < plannedProgress - 5}
        />
        <KpiCard
          title="התקדמות נתיב קריטי"
          value={`${criticalProgress.toFixed(1)}%`}
          sub="פעילויות קריטיות בלבד"
          color={criticalProgress >= plannedProgress * 0.85 ? '#2ecc71' : '#e74c3c'}
          icon="⚠️"
          alert={criticalProgress < nonCriticalProgress - 15}
        />
        <KpiCard
          title="מדד ניפוח (Inflation)"
          value={`×${inflationIndex.toFixed(3)}`}
          sub={`סקופ מנופח ב-${inflationPct}%`}
          color={inflationIndex > 1.05 ? '#e74c3c' : '#2ecc71'}
          icon="📈"
          alert={inflationIndex > 1.05}
        />
        <KpiCard
          title="SPI – מדד ביצוע זמן"
          value={productivityIndex.toFixed(3)}
          sub={productivityIndex < 0.90 ? 'מתחת ליעד' : 'תקין'}
          color={spiColor(productivityIndex)}
          icon="⏱️"
          alert={productivityIndex < 0.85}
        />
        <KpiCard
          title="פער Progress על נייר"
          value={`${paperGap}%`}
          sub="שוליות מול קריטי"
          color={parseFloat(paperGap) > 15 ? '#e74c3c' : '#2ecc71'}
          icon="📄"
          alert={parseFloat(paperGap) > 15}
        />
        <KpiCard
          title="איחור חזוי"
          value={delayDays > 0 ? `${delayDays} ימים` : 'בזמן'}
          sub={delayDays > 0 ? `${delayMonths} חודשים | סיום: ${estEnd}` : `סיום מתוכנן: ${plannedEnd}`}
          color={delayDays > 60 ? '#e74c3c' : delayDays > 0 ? '#f39c12' : '#2ecc71'}
          icon="🗓️"
          alert={delayDays > 30}
        />
        <KpiCard
          title="ציון בריאות פרויקט"
          value={`${healthScore}/100`}
          sub={healthScore >= 70 ? 'תקין' : healthScore >= 50 ? 'נדרש ניטור' : 'בסיכון גבוה'}
          color={healthColor(healthScore)}
          icon="🏥"
          alert={healthScore < 50}
        />
      </div>

      <div className="progress-bars-row">
        <ProgressBar label="מתוכנן" value={plannedProgress} color="#3498db" />
        <ProgressBar label="מדווח" value={reportedProgress} color="#9b59b6" />
        <ProgressBar label="אמיתי" value={realProgress} color="#2ecc71" />
        <ProgressBar label="קריטי" value={criticalProgress} color="#e74c3c" />
      </div>
    </div>
  );
}

function ProgressBar({ label, value, color }) {
  return (
    <div className="prog-bar-wrap">
      <div className="prog-bar-label">{label}</div>
      <div className="prog-bar-track">
        <div className="prog-bar-fill" style={{ width: `${Math.min(value, 100)}%`, background: color }} />
      </div>
      <div className="prog-bar-pct" style={{ color }}>{value.toFixed(1)}%</div>
    </div>
  );
}
