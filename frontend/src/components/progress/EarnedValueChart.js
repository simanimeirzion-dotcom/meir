import React from 'react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer
} from 'recharts';
import './progress.css';

const ILS = v => `₪${(v / 1e6).toFixed(1)}M`;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="chart-tooltip">
      <div className="tooltip-title">{label}</div>
      {payload.map(p => (
        p.value !== null && (
          <div key={p.dataKey} style={{ color: p.color }}>
            {p.name}: {typeof p.value === 'number' && p.value > 1000 ? ILS(p.value) : `${p.value?.toFixed(3)}`}
          </div>
        )
      ))}
    </div>
  );
};

export default function EarnedValueChart({ earnedValueSeries }) {
  if (!earnedValueSeries || earnedValueSeries.length === 0) return null;

  const chartData = earnedValueSeries.map(d => ({
    name: d.label,
    'ערך מתוכנן (PV)': d.PV,
    'ערך מורווח (EV)': d.EV,
    'SPI': d.SPI,
    'סטייה לוח זמנים': d.scheduleVariance
  }));

  const latestSPI = earnedValueSeries[earnedValueSeries.length - 1]?.SPI;
  const spiColor = latestSPI >= 0.95 ? '#2ecc71' : latestSPI >= 0.80 ? '#f39c12' : '#e74c3c';

  return (
    <div className="dashboard-section">
      <div className="section-header">
        <h2>ניתוח Earned Value – PV מול EV</h2>
        <p className="section-desc">
          השוואת ערך מתוכנן (PV) מול ערך מורווח (EV) לאורך זמן, ומדד ביצוע זמן (SPI).
          SPI &lt; 1 מעיד על איחור לוח זמנים.
        </p>
      </div>

      <div className="ev-summary-row">
        <div className="ev-metric">
          <span className="ev-label">PV (ערך מתוכנן)</span>
          <span className="ev-value" style={{ color: '#3498db' }}>
            {ILS(earnedValueSeries[earnedValueSeries.length - 1]?.PV || 0)}
          </span>
        </div>
        <div className="ev-metric">
          <span className="ev-label">EV (ערך מורווח)</span>
          <span className="ev-value" style={{ color: '#2ecc71' }}>
            {ILS(earnedValueSeries[earnedValueSeries.length - 1]?.EV || 0)}
          </span>
        </div>
        <div className="ev-metric">
          <span className="ev-label">SPI נוכחי</span>
          <span className="ev-value" style={{ color: spiColor }}>
            {latestSPI?.toFixed(3)}
          </span>
        </div>
        <div className="ev-metric">
          <span className="ev-label">סטיית לוח זמנים</span>
          <span className="ev-value" style={{ color: '#e74c3c' }}>
            {ILS(Math.abs(earnedValueSeries[earnedValueSeries.length - 1]?.scheduleVariance || 0))}
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={380}>
        <ComposedChart data={chartData} margin={{ top: 10, right: 40, left: 20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3e" />
          <XAxis dataKey="name" tick={{ fill: '#aaa', fontSize: 12 }} />
          <YAxis
            yAxisId="money"
            tickFormatter={v => `₪${(v / 1e6).toFixed(0)}M`}
            tick={{ fill: '#aaa', fontSize: 12 }}
            orientation="right"
          />
          <YAxis
            yAxisId="spi"
            domain={[0, 1.5]}
            tickFormatter={v => v.toFixed(2)}
            tick={{ fill: '#aaa', fontSize: 12 }}
            orientation="left"
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ color: '#ccc', fontSize: 13 }} />

          <Bar yAxisId="money" dataKey="ערך מתוכנן (PV)" fill="#3498db" opacity={0.7} radius={[3, 3, 0, 0]} />
          <Bar yAxisId="money" dataKey="ערך מורווח (EV)" fill="#2ecc71" opacity={0.7} radius={[3, 3, 0, 0]} />
          <Line
            yAxisId="spi"
            type="monotone"
            dataKey="SPI"
            stroke="#f39c12"
            strokeWidth={2.5}
            dot={{ r: 5, fill: '#f39c12' }}
          />
        </ComposedChart>
      </ResponsiveContainer>

      <div className="spi-scale">
        <div className="spi-zone green">SPI ≥ 0.95: תקין</div>
        <div className="spi-zone orange">0.80 ≤ SPI &lt; 0.95: ניטור</div>
        <div className="spi-zone red">SPI &lt; 0.80: איחור</div>
      </div>
    </div>
  );
}
