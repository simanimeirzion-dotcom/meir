import React, { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ReferenceLine, ResponsiveContainer
} from 'recharts';
import './progress.css';

const COLORS = ['#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6', '#1abc9c', '#e67e22', '#34495e'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-title">{label}</div>
      {payload.map(p => (
        <div key={p.dataKey} style={{ color: p.color }}>
          {p.name}: {(p.value * 100).toFixed(1)}% מהתוכנן
        </div>
      ))}
    </div>
  );
};

export default function ProductivityChart({ productivityAnalysis }) {
  const [showCriticalOnly, setShowCriticalOnly] = useState(false);

  if (!productivityAnalysis) return null;

  const { trends, suspiciousDrops } = productivityAnalysis;

  const allMonths = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני'];

  const activeTrends = (showCriticalOnly
    ? trends.filter(t => t.isCritical)
    : trends
  ).filter(t => t.monthlyData.length > 0);

  const chartData = allMonths.map((label, mi) => {
    const row = { name: label };
    for (const trend of activeTrends) {
      const m = trend.monthlyData.find(d => d.month === mi + 1);
      row[trend.activityId] = m ? m.ratio : null;
    }
    return row;
  });

  return (
    <div className="dashboard-section">
      <div className="section-header">
        <h2>מגמת פרודוקטיביות – ביחס לתוכנן</h2>
        <p className="section-desc">
          יחס פרודוקטיביות בפועל לתוכנן (1.0 = כמצופה). ירידה מתחת ל-0.75 נחשבת חשודה.
        </p>
      </div>

      <div className="toggle-row">
        <button
          className={`filter-btn ${!showCriticalOnly ? 'active' : ''}`}
          onClick={() => setShowCriticalOnly(false)}
        >כל הפעילויות</button>
        <button
          className={`filter-btn ${showCriticalOnly ? 'active' : ''}`}
          onClick={() => setShowCriticalOnly(true)}
        >קריטיות בלבד</button>
      </div>

      <ResponsiveContainer width="100%" height={360}>
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
          <XAxis dataKey="name" tick={{ fill: '#aaa', fontSize: 12 }} />
          <YAxis
            tickFormatter={v => `${(v * 100).toFixed(0)}%`}
            tick={{ fill: '#aaa', fontSize: 12 }}
            domain={[0, 1.4]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend
            formatter={id => {
              const t = trends.find(x => x.activityId === id);
              return t ? `${id}: ${t.activityName}` : id;
            }}
            wrapperStyle={{ color: '#ccc', fontSize: 12 }}
          />

          {/* Target line */}
          <ReferenceLine y={1.0} stroke="#3498db" strokeDasharray="4 2"
            label={{ value: 'יעד 100%', fill: '#3498db', fontSize: 11 }} />

          {/* Warning threshold */}
          <ReferenceLine y={0.75} stroke="#e74c3c" strokeDasharray="4 2"
            label={{ value: 'סף אזהרה 75%', fill: '#e74c3c', fontSize: 11 }} />

          {activeTrends.map((t, i) => (
            <Line
              key={t.activityId}
              type="monotone"
              dataKey={t.activityId}
              name={t.activityId}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={t.isCritical ? 2.5 : 1.5}
              strokeDasharray={t.isCritical ? undefined : '4 2'}
              dot={{ r: 4 }}
              connectNulls
            />
          ))}
        </LineChart>
      </ResponsiveContainer>

      {suspiciousDrops.length > 0 && (
        <div className="suspicious-drops-section">
          <h3>ירידות פרודוקטיביות חשודות</h3>
          <div className="drops-table">
            <div className="drops-header">
              <span>פעילות</span>
              <span>חודש</span>
              <span>תוכנן</span>
              <span>בפועל</span>
              <span>ירידה</span>
              <span>מסלול</span>
            </div>
            {suspiciousDrops.map((d, i) => (
              <div key={i} className={`drop-row ${d.isCritical ? 'critical-row' : ''}`}>
                <span>{d.activityId}: {d.activityName}</span>
                <span>{d.label}</span>
                <span>{d.baselineProductivity.toFixed(1)}</span>
                <span>{d.actualProductivity.toFixed(1)}</span>
                <span className="drop-pct">-{d.dropPct}%</span>
                <span className={d.isCritical ? 'tag-critical' : 'tag-normal'}>
                  {d.isCritical ? '🔴 קריטי' : '⚪ לא-קריטי'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
