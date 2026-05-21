import React from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, ResponsiveContainer
} from 'recharts';
import './progress.css';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-title">{label}</div>
      {payload.map(p => (
        p.value !== null && (
          <div key={p.dataKey} style={{ color: p.color }}>
            {p.name}: {p.value?.toFixed(1)}%
          </div>
        )
      ))}
    </div>
  );
};

export default function SCurveChart({ sCurveData, inflation }) {
  if (!sCurveData) return null;

  // Find months with manipulation flags
  const manipMonths = [];
  if (inflation?.events) {
    const seen = new Set();
    for (const ev of inflation.events) {
      if (!seen.has(ev.month)) {
        manipMonths.push({ month: ev.month, label: ev.label });
        seen.add(ev.month);
      }
    }
  }

  const chartData = sCurveData.map(d => ({
    name: d.label,
    month: d.month,
    'מתוכנן (Baseline)': d.planned,
    'מדווח': d.reported,
    'אמיתי (מנורמל)': d.real
  }));

  return (
    <div className="dashboard-section">
      <div className="section-header">
        <h2>עקומת S – השוואה בין מתוכנן, מדווח ואמיתי</h2>
        <p className="section-desc">
          עקומת הבסיס (כחול) מול ההתקדמות המדווחת (סגול) ומול ההתקדמות האמיתית המנורמלת (ירוק).
          אזורים אפורים מסמנים חודשים שבהם זוהו מניפולציות.
        </p>
      </div>

      <div className="chart-legend-badges">
        {manipMonths.map(m => (
          <span key={m.month} className="manip-badge">⚠ {m.label} – מניפולציה</span>
        ))}
      </div>

      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
          <XAxis dataKey="name" tick={{ fill: '#aaa', fontSize: 12 }} />
          <YAxis
            tickFormatter={v => `${v}%`}
            tick={{ fill: '#aaa', fontSize: 12 }}
            domain={[0, 100]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ color: '#ccc', fontSize: 13 }} />

          {manipMonths.map(m => {
            const dataIdx = sCurveData.findIndex(d => d.month === m.month);
            if (dataIdx < 0) return null;
            return (
              <ReferenceLine
                key={m.month}
                x={chartData[dataIdx]?.name}
                stroke="#e74c3c"
                strokeDasharray="5 3"
                label={{ value: '⚠', fill: '#e74c3c', fontSize: 14 }}
              />
            );
          })}

          <Line
            type="monotone"
            dataKey="מתוכנן (Baseline)"
            stroke="#3498db"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#3498db' }}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="מדווח"
            stroke="#9b59b6"
            strokeWidth={2.5}
            strokeDasharray="6 2"
            dot={{ r: 4, fill: '#9b59b6' }}
            connectNulls
          />
          <Line
            type="monotone"
            dataKey="אמיתי (מנורמל)"
            stroke="#2ecc71"
            strokeWidth={2.5}
            dot={{ r: 4, fill: '#2ecc71' }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>

      <div className="scurve-explanation">
        <div className="explanation-item">
          <span className="dot" style={{ background: '#3498db' }} />
          <span><strong>מתוכנן (Baseline)</strong> – עקומת ה-S המקורית לפי לוח הזמנים הבסיסי</span>
        </div>
        <div className="explanation-item">
          <span className="dot" style={{ background: '#9b59b6' }} />
          <span><strong>מדווח</strong> – מה שהקבלן מדווח, כולל פעילויות מנופחות</span>
        </div>
        <div className="explanation-item">
          <span className="dot" style={{ background: '#2ecc71' }} />
          <span><strong>אמיתי (מנורמל)</strong> – התקדמות רק לפי פעילויות הבסיס המקוריות</span>
        </div>
      </div>
    </div>
  );
}
