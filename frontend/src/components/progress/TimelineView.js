import React, { useState } from 'react';
import './progress.css';

const MANIP_COLORS = {
  activity_addition: '#e74c3c',
  duration_extension: '#f39c12',
  weight_change: '#9b59b6',
  paper_progress: '#e67e22',
  productivity_drop: '#c0392b'
};

const MANIP_LABELS = {
  activity_addition: 'הוספת פעילות',
  duration_extension: 'הארכת משך',
  weight_change: 'שינוי משקל',
  paper_progress: 'Progress נייר',
  productivity_drop: 'ירידת תפוקה'
};

export default function TimelineView({ snapshots, inflation, productivityAnalysis, paperProgress }) {
  const [selectedMonth, setSelectedMonth] = useState(null);

  if (!snapshots) return null;

  const MONTHS = [
    { month: 1, label: 'ינואר' },
    { month: 2, label: 'פברואר' },
    { month: 3, label: 'מרץ' },
    { month: 4, label: 'אפריל' },
    { month: 5, label: 'מאי' },
    { month: 6, label: 'יוני' },
    { month: 7, label: 'יולי' },
    { month: 8, label: 'אוגוסט' },
    { month: 9, label: 'ספטמבר' },
    { month: 10, label: 'אוקטובר' },
    { month: 11, label: 'נובמבר' },
    { month: 12, label: 'דצמבר' }
  ];

  // Build month event map
  const monthEvents = {};
  MONTHS.forEach(m => { monthEvents[m.month] = []; });

  for (const ev of (inflation?.events || [])) {
    if (monthEvents[ev.month]) monthEvents[ev.month].push(ev.type);
  }
  for (const pp of (paperProgress || [])) {
    if (pp.isPaperProgress && monthEvents[pp.month]) monthEvents[pp.month].push('paper_progress');
  }
  for (const drop of (productivityAnalysis?.suspiciousDrops || [])) {
    if (monthEvents[drop.month]) monthEvents[drop.month].push('productivity_drop');
  }

  const getMonthDetail = (month) => {
    const evts = (inflation?.events || []).filter(e => e.month === month);
    const pp = (paperProgress || []).find(p => p.month === month);
    const drops = (productivityAnalysis?.suspiciousDrops || []).filter(d => d.month === month);
    const snap = snapshots.find(s => s.month === month);
    return { evts, pp, drops, snap };
  };

  const detail = selectedMonth ? getMonthDetail(selectedMonth) : null;

  const hasReporting = (month) => snapshots.some(s => s.month === month);
  const hasManip = (month) => monthEvents[month]?.length > 0;

  return (
    <div className="dashboard-section">
      <div className="section-header">
        <h2>תצוגת Timeline – מניפולציות לאורך הפרויקט</h2>
        <p className="section-desc">לחץ על חודש לפרטים מלאים על האירועים שזוהו.</p>
      </div>

      <div className="timeline-strip">
        {MONTHS.map(m => {
          const types = [...new Set(monthEvents[m.month])];
          const reported = hasReporting(m.month);
          const hasIssues = hasManip(m.month);
          return (
            <div
              key={m.month}
              className={`timeline-month ${reported ? 'reported' : 'future'} ${hasIssues ? 'has-issues' : ''} ${selectedMonth === m.month ? 'selected' : ''}`}
              onClick={() => setSelectedMonth(selectedMonth === m.month ? null : m.month)}
            >
              <div className="tm-label">{m.label}</div>
              <div className="tm-icons">
                {types.map(type => (
                  <span
                    key={type}
                    className="tm-dot"
                    style={{ background: MANIP_COLORS[type] || '#666' }}
                    title={MANIP_LABELS[type] || type}
                  />
                ))}
                {!hasIssues && reported && <span className="tm-dot" style={{ background: '#2ecc71' }} title="תקין" />}
                {!reported && <span className="tm-future-tag">עתידי</span>}
              </div>
            </div>
          );
        })}
      </div>

      <div className="timeline-legend">
        {Object.entries(MANIP_LABELS).map(([type, label]) => (
          <span key={type} className="tm-legend-item">
            <span className="tm-dot" style={{ background: MANIP_COLORS[type] }} />
            {label}
          </span>
        ))}
        <span className="tm-legend-item">
          <span className="tm-dot" style={{ background: '#2ecc71' }} />
          תקין
        </span>
      </div>

      {detail && (
        <div className="month-detail-panel">
          <h3>
            פרטי חודש: {MONTHS.find(m => m.month === selectedMonth)?.label} 2025
          </h3>

          {detail.snap && (
            <div className="detail-snapshot">
              <div className="detail-row">
                <span>התקדמות מדווחת</span>
                <strong>{detail.snap.reportedProgress?.toFixed(1)}%</strong>
              </div>
              <div className="detail-row">
                <span>התקדמות אמיתית</span>
                <strong>{detail.snap.baselineNormalisedProgress?.toFixed(1)}%</strong>
              </div>
              <div className="detail-row">
                <span>קריטי</span>
                <strong>{detail.snap.criticalProgress?.toFixed(1)}%</strong>
              </div>
            </div>
          )}

          {detail.evts.length > 0 && (
            <div className="detail-events">
              <h4>אירועי מניפולציה</h4>
              {detail.evts.map((ev, i) => (
                <div key={i} className="detail-event" style={{ borderRight: `3px solid ${MANIP_COLORS[ev.type]}` }}>
                  <span className="detail-ev-type" style={{ color: MANIP_COLORS[ev.type] }}>
                    {MANIP_LABELS[ev.type]}
                  </span>
                  {ev.activityName && <span className="detail-ev-act">{ev.activityName}</span>}
                  {ev.extensionDays && <span>+{ev.extensionDays} ימים</span>}
                  {ev.weight && <span>משקל +{ev.weight}%</span>}
                  {ev.delta !== undefined && <span>Δ {ev.delta > 0 ? '+' : ''}{ev.delta}%</span>}
                  {ev.reason && <span className="detail-reason">{ev.reason}</span>}
                  <span className={`legit-tag ${ev.isLegitimate ? 'legit' : 'suspicious'}`}>
                    {ev.isLegitimate ? '✓' : '✗ חשוד'}
                  </span>
                </div>
              ))}
            </div>
          )}

          {detail.pp && detail.pp.isPaperProgress && (
            <div className="detail-paper">
              <h4>⚠ Progress על נייר</h4>
              <p>
                פעילויות לא-קריטיות: <strong>{detail.pp.nonCriticalProgress.toFixed(1)}%</strong>
                &nbsp;|&nbsp;
                קריטיות: <strong>{detail.pp.criticalProgress.toFixed(1)}%</strong>
                &nbsp;|&nbsp;
                פער: <strong style={{ color: '#e74c3c' }}>{detail.pp.gap.toFixed(1)}%</strong>
              </p>
            </div>
          )}

          {detail.drops.length > 0 && (
            <div className="detail-drops">
              <h4>ירידות פרודוקטיביות</h4>
              {detail.drops.map((d, i) => (
                <div key={i} className="detail-drop">
                  <span>{d.activityId}: {d.activityName}</span>
                  <span style={{ color: '#e74c3c' }}>-{d.dropPct}%</span>
                  {d.isCritical && <span className="tag-critical">קריטי</span>}
                </div>
              ))}
            </div>
          )}

          {detail.evts.length === 0 && !detail.pp?.isPaperProgress && detail.drops.length === 0 && (
            <div className="no-events">לא זוהו מניפולציות בחודש זה</div>
          )}
        </div>
      )}
    </div>
  );
}
