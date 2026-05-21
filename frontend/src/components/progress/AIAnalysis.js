import React, { useState } from 'react';
import './progress.css';

const TYPE_STYLES = {
  danger:  { bg: '#3d0a0a', border: '#e74c3c', icon: '🚨' },
  warning: { bg: '#3d2a00', border: '#f39c12', icon: '⚠️' },
  info:    { bg: '#0a2040', border: '#3498db', icon: 'ℹ️' },
  success: { bg: '#0a2d18', border: '#2ecc71', icon: '✅' }
};

export default function AIAnalysis({ aiInsights, summary }) {
  const [expanded, setExpanded] = useState(null);

  if (!aiInsights || aiInsights.length === 0) return null;

  const riskScore = aiInsights.filter(i => i.type === 'danger').length;
  const warnScore = aiInsights.filter(i => i.type === 'warning').length;

  const overallRisk = riskScore >= 2 ? 'critical' : riskScore >= 1 ? 'high' : warnScore >= 2 ? 'medium' : 'low';
  const riskLabels = { critical: 'קריטי', high: 'גבוה', medium: 'בינוני', low: 'נמוך' };
  const riskColors = { critical: '#e74c3c', high: '#e67e22', medium: '#f39c12', low: '#2ecc71' };

  return (
    <div className="dashboard-section">
      <div className="section-header">
        <h2>ניתוח AI – ממצאים וחשדות</h2>
        <p className="section-desc">
          המערכת מנתחת את דפוסי ההתנהגות של הקבלן ומזהה סיכוני ניפוח ומניפולציה.
        </p>
      </div>

      <div className="ai-risk-bar">
        <div className="ai-risk-label">רמת סיכון כוללת:</div>
        <div className="ai-risk-badge" style={{ background: riskColors[overallRisk] + '33', color: riskColors[overallRisk], border: `2px solid ${riskColors[overallRisk]}` }}>
          {riskLabels[overallRisk]}
        </div>
        <div className="ai-risk-counts">
          <span style={{ color: '#e74c3c' }}>🚨 {riskScore} קריטי</span>
          <span style={{ color: '#f39c12' }}>⚠️ {warnScore} אזהרה</span>
        </div>
      </div>

      <div className="ai-insights-list">
        {aiInsights.map((insight, i) => {
          const style = TYPE_STYLES[insight.type] || TYPE_STYLES.info;
          const isOpen = expanded === i;
          return (
            <div
              key={i}
              className={`ai-card ${isOpen ? 'ai-card-open' : ''}`}
              style={{ background: style.bg, borderRight: `4px solid ${style.border}` }}
            >
              <div className="ai-card-header" onClick={() => setExpanded(isOpen ? null : i)}>
                <span className="ai-icon">{style.icon}</span>
                <span className="ai-title" style={{ color: style.border }}>{insight.title}</span>
                <span className="ai-chevron">{isOpen ? '▲' : '▼'}</span>
              </div>
              {isOpen && (
                <div className="ai-card-body">
                  <p>{insight.body}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="ai-pattern-section">
        <h3>דפוסי מניפולציה מוכרים</h3>
        <div className="pattern-grid">
          <PatternCard
            name='Scope Creep ממניפולטיבי'
            description='הוספת פעילויות קטנות ורבות לפרויקט, כל אחת בנפרד אינה מועלת לדיון, אך ביחד מנפחות את הסקופ ב-5-15%.'
            detected={summary && summary.inflationIndex > 1.03}
          />
          <PatternCard
            name='Duration Padding'
            description='הארכת משכים של פעילויות קריטיות ללא שינוי תכולה אמיתי. מאפשרת לקבלן לדווח "על מסלול" בעוד הפרויקט מאחר.'
            detected={summary && summary.productivityIndex < 0.92}
          />
          <PatternCard
            name='Weight Shuffling'
            description='שינוי משקלות פעילויות: הגדלת משקל מה שהסתיים, הפחתת משקל מה שמאחר. מייצר נראות התקדמות שווא.'
            detected={summary && summary.reportedProgress > summary.realProgress + 3}
          />
          <PatternCard
            name='Front Loading'
            description='קצב גבוה בתחילת הפרויקט בפעילויות קלות/לא-קריטיות, יצירת מומנטום מדומה לפני שמתגלים הקשיים האמיתיים.'
            detected={summary && summary.nonCriticalProgress > summary.criticalProgress + 10}
          />
          <PatternCard
            name='Milestone Manufacturing'
            description='יצירת Milestones מלאכותיים שקל להשיג, ודיווח השלמתם ליצירת אשליית התקדמות משמעותית.'
            detected={false}
          />
          <PatternCard
            name='Critical Path Avoidance'
            description='העברת משאבים מפעילויות קריטיות לפעילויות שוליות, על מנת להציג "עסוקים" בעוד הנתיב הקריטי מאחר.'
            detected={summary && summary.criticalProgress < summary.nonCriticalProgress - 12}
          />
        </div>
      </div>
    </div>
  );
}

function PatternCard({ name, description, detected }) {
  return (
    <div className={`pattern-card ${detected ? 'pattern-detected' : 'pattern-clear'}`}>
      <div className="pattern-status">
        {detected ? '🔴 זוהה' : '🟢 לא זוהה'}
      </div>
      <div className="pattern-name">{name}</div>
      <div className="pattern-desc">{description}</div>
    </div>
  );
}
