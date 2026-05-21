import React, { useState } from 'react';
import './progress.css';

const TYPE_LABELS = {
  activity_addition: { label: 'הוספת פעילות', icon: '➕', color: '#e74c3c' },
  duration_extension: { label: 'הארכת משך', icon: '⏳', color: '#f39c12' },
  weight_change: { label: 'שינוי משקל', icon: '⚖️', color: '#9b59b6' },
  paper_progress: { label: 'Progress על נייר', icon: '📄', color: '#e67e22' }
};

const SEVERITY_COLORS = { high: '#e74c3c', medium: '#f39c12', low: '#3498db' };

export default function InflationPanel({ inflation, paperProgress }) {
  const [filterType, setFilterType] = useState('all');

  if (!inflation) return null;

  const { events, inflationIndex, totalAddedActivities, totalAddedWeight } = inflation;

  const paperEvents = (paperProgress || [])
    .filter(p => p.isPaperProgress)
    .map(p => ({
      type: 'paper_progress',
      month: p.month,
      label: p.label,
      description: `פעילויות שוליות ב-${p.nonCriticalProgress.toFixed(1)}% מול קריטיות ב-${p.criticalProgress.toFixed(1)}% (פער ${p.gap.toFixed(1)}%)`,
      severity: p.gap > 20 ? 'high' : 'medium'
    }));

  const allEvents = [...events, ...paperEvents].sort((a, b) => a.month - b.month);
  const filtered = filterType === 'all' ? allEvents : allEvents.filter(e => e.type === filterType);

  return (
    <div className="dashboard-section">
      <div className="section-header">
        <h2>זיהוי מניפולציות – Timeline</h2>
        <p className="section-desc">
          כל שינוי שזוהה לאורך חיי הפרויקט: הוספת פעילויות, הארכת משכים, שינויי משקל ו-Progress על נייר.
        </p>
      </div>

      <div className="inflation-summary-row">
        <div className="infl-summary-card" style={{ borderColor: '#e74c3c' }}>
          <div className="infl-num">{inflationIndex.toFixed(3)}</div>
          <div className="infl-lbl">מדד ניפוח כולל</div>
        </div>
        <div className="infl-summary-card" style={{ borderColor: '#f39c12' }}>
          <div className="infl-num">+{totalAddedActivities}</div>
          <div className="infl-lbl">פעילויות שנוספו</div>
        </div>
        <div className="infl-summary-card" style={{ borderColor: '#9b59b6' }}>
          <div className="infl-num">+{totalAddedWeight.toFixed(1)}%</div>
          <div className="infl-lbl">סקופ מנופח</div>
        </div>
        <div className="infl-summary-card" style={{ borderColor: '#e67e22' }}>
          <div className="infl-num">{events.filter(e => e.type === 'duration_extension').length}</div>
          <div className="infl-lbl">הארכות משך</div>
        </div>
        <div className="infl-summary-card" style={{ borderColor: '#8e44ad' }}>
          <div className="infl-num">{events.filter(e => e.type === 'weight_change').length}</div>
          <div className="infl-lbl">שינויי משקל</div>
        </div>
      </div>

      <div className="filter-bar">
        {['all', 'activity_addition', 'duration_extension', 'weight_change', 'paper_progress'].map(t => (
          <button
            key={t}
            className={`filter-btn ${filterType === t ? 'active' : ''}`}
            onClick={() => setFilterType(t)}
          >
            {t === 'all' ? 'הכל' : TYPE_LABELS[t]?.label}
          </button>
        ))}
      </div>

      <div className="events-timeline">
        {filtered.length === 0 && (
          <div className="no-events">לא נמצאו אירועים בסינון זה</div>
        )}
        {filtered.map((ev, i) => {
          const meta = TYPE_LABELS[ev.type] || { label: ev.type, icon: '•', color: '#666' };
          return (
            <div key={i} className="timeline-event" style={{ borderRight: `4px solid ${meta.color}` }}>
              <div className="ev-month-badge" style={{ background: meta.color }}>
                {meta.icon} {ev.label}
              </div>
              <div className="ev-type" style={{ color: meta.color }}>{meta.label}</div>
              <div className="ev-details">
                {ev.type === 'activity_addition' && (
                  <>
                    <span className="ev-field">פעילות: <strong>{ev.activityName}</strong></span>
                    <span className="ev-field">משקל: <strong>+{ev.weight}%</strong></span>
                    <span className="ev-field">משך: {ev.duration} ימים</span>
                    <span className="ev-field">סיבה: {ev.reason}</span>
                    <span className={`legit-tag ${ev.isLegitimate ? 'legit' : 'suspicious'}`}>
                      {ev.isLegitimate ? '✓ לגיטימי' : '✗ חשוד'}
                    </span>
                  </>
                )}
                {ev.type === 'duration_extension' && (
                  <>
                    <span className="ev-field">פעילות: <strong>{ev.activityName}</strong></span>
                    <span className="ev-field">מ-<strong>{ev.fromDuration}</strong> ל-<strong>{ev.toDuration}</strong> ימים</span>
                    <span className="ev-field">הארכה: <strong>+{ev.extensionDays} ימים ({ev.extensionPct}%)</strong></span>
                    <span className="ev-field">סיבה: {ev.reason}</span>
                    <span className={`legit-tag ${ev.isLegitimate ? 'legit' : 'suspicious'}`}>
                      {ev.isLegitimate ? '✓ לגיטימי' : '✗ ללא Change Order'}
                    </span>
                  </>
                )}
                {ev.type === 'weight_change' && (
                  <>
                    <span className="ev-field">פעילות: <strong>{ev.activityName}</strong></span>
                    <span className="ev-field">
                      משקל: <strong>{ev.fromWeight}%</strong> → <strong>{ev.toWeight}%</strong>
                      &nbsp;({ev.delta > 0 ? '+' : ''}{ev.delta}%)
                    </span>
                    <span className="ev-field">חשד: {ev.suspicion}</span>
                    <span className="legit-tag suspicious">✗ מניפולציית משקל</span>
                  </>
                )}
                {ev.type === 'paper_progress' && (
                  <span className="ev-field">{ev.description}</span>
                )}
              </div>
              <div className={`severity-badge sev-${ev.severity}`}>
                חומרה: {ev.severity === 'high' ? 'גבוהה' : ev.severity === 'medium' ? 'בינונית' : 'נמוכה'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
