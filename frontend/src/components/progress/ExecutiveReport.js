import React from 'react';
import './progress.css';

const ILS = v => `₪${(v / 1e6).toFixed(1)}M`;

function StatusBadge({ value, good, warn, label }) {
  const color = value >= good ? '#2ecc71' : value >= warn ? '#f39c12' : '#e74c3c';
  const text  = value >= good ? 'תקין'    : value >= warn ? 'סיכון בינוני' : 'סיכון גבוה';
  return (
    <span className="status-badge" style={{ background: color + '22', color, border: `1px solid ${color}` }}>
      {text}
    </span>
  );
}

export default function ExecutiveReport({ summary, projectInfo, inflation, forecast, earnedValueSeries, paperProgress }) {
  if (!summary || !projectInfo) return null;

  const latestEV = earnedValueSeries?.[earnedValueSeries.length - 1];
  const lastPaper = paperProgress?.[paperProgress.length - 1];
  const today = new Date().toLocaleDateString('he-IL');

  const handlePrint = () => window.print();

  const totalExtensionDays = (inflation?.events || [])
    .filter(e => e.type === 'duration_extension')
    .reduce((s, e) => s + (e.extensionDays || 0), 0);

  const weightManipCount = (inflation?.events || []).filter(e => e.type === 'weight_change').length;

  const totalInflationPct = ((inflation?.inflationIndex - 1) * 100).toFixed(1);

  return (
    <div className="dashboard-section exec-report" id="exec-report">
      <div className="section-header">
        <h2>דו"ח מנהלים – Executive Report</h2>
        <button className="print-btn" onClick={handlePrint}>🖨 הדפס דו"ח</button>
      </div>

      <div className="report-header-block">
        <div className="report-logo">Progress Integrity Report</div>
        <table className="report-meta-table">
          <tbody>
            <tr><td>פרויקט</td><td><strong>{projectInfo.name}</strong></td></tr>
            <tr><td>קבלן</td><td>{projectInfo.contractor}</td></tr>
            <tr><td>בעל הפרויקט</td><td>{projectInfo.owner}</td></tr>
            <tr><td>תאריך הפקה</td><td>{today}</td></tr>
            <tr><td>תקציב כולל</td><td>{ILS(projectInfo.totalBudget)}</td></tr>
            <tr><td>תאריך סיום מתוכנן</td><td>{new Date(projectInfo.plannedEndDate).toLocaleDateString('he-IL')}</td></tr>
          </tbody>
        </table>
      </div>

      <div className="report-section">
        <h3>1. סיכום ביצועים נוכחי</h3>
        <table className="report-table">
          <thead>
            <tr>
              <th>מדד</th>
              <th>ערך</th>
              <th>ערך מתוכנן</th>
              <th>סטייה</th>
              <th>סטטוס</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>התקדמות מדווחת</td>
              <td>{summary.reportedProgress.toFixed(1)}%</td>
              <td>{summary.plannedProgress.toFixed(1)}%</td>
              <td>{(summary.reportedProgress - summary.plannedProgress).toFixed(1)}%</td>
              <td><StatusBadge value={summary.reportedProgress} good={summary.plannedProgress - 2} warn={summary.plannedProgress - 8} /></td>
            </tr>
            <tr>
              <td>התקדמות אמיתית (מנורמל)</td>
              <td>{summary.realProgress.toFixed(1)}%</td>
              <td>{summary.plannedProgress.toFixed(1)}%</td>
              <td style={{ color: summary.realProgress < summary.plannedProgress ? '#e74c3c' : '#2ecc71' }}>
                {(summary.realProgress - summary.plannedProgress).toFixed(1)}%
              </td>
              <td><StatusBadge value={summary.realProgress} good={summary.plannedProgress - 3} warn={summary.plannedProgress - 8} /></td>
            </tr>
            <tr>
              <td>התקדמות נתיב קריטי</td>
              <td>{summary.criticalProgress.toFixed(1)}%</td>
              <td>{summary.plannedProgress.toFixed(1)}%</td>
              <td style={{ color: summary.criticalProgress < summary.plannedProgress * 0.8 ? '#e74c3c' : '#2ecc71' }}>
                {(summary.criticalProgress - summary.plannedProgress).toFixed(1)}%
              </td>
              <td><StatusBadge value={summary.criticalProgress / summary.plannedProgress} good={0.9} warn={0.75} /></td>
            </tr>
            <tr>
              <td>SPI (מדד ביצוע זמן)</td>
              <td>{summary.productivityIndex.toFixed(3)}</td>
              <td>1.000</td>
              <td>{(summary.productivityIndex - 1).toFixed(3)}</td>
              <td><StatusBadge value={summary.productivityIndex} good={0.95} warn={0.80} /></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="report-section">
        <h3>2. ממצאי מניפולציות</h3>
        <div className="findings-grid">
          <div className={`finding-card ${inflation?.totalAddedActivities > 0 ? 'finding-danger' : 'finding-ok'}`}>
            <div className="finding-title">פעילויות שנוספו</div>
            <div className="finding-value">{inflation?.totalAddedActivities || 0}</div>
            <div className="finding-desc">
              {inflation?.totalAddedActivities > 0
                ? `הקבלן הוסיף ${inflation.totalAddedActivities} פעילויות שלא היו בבסיס, ומנפח את הסקופ ב-${totalInflationPct}%.`
                : 'לא זוהו פעילויות שנוספו מחוץ לבסיס.'}
            </div>
          </div>

          <div className={`finding-card ${totalExtensionDays > 0 ? 'finding-danger' : 'finding-ok'}`}>
            <div className="finding-title">הארכות משך כוללות</div>
            <div className="finding-value">+{totalExtensionDays} ימים</div>
            <div className="finding-desc">
              {totalExtensionDays > 0
                ? `הקבלן האריך פעילויות ב-${totalExtensionDays} ימים בסך הכול ללא Change Order מאושר.`
                : 'לא זוהו הארכות משך חריגות.'}
            </div>
          </div>

          <div className={`finding-card ${weightManipCount > 0 ? 'finding-danger' : 'finding-ok'}`}>
            <div className="finding-title">שינויי משקל</div>
            <div className="finding-value">{weightManipCount}</div>
            <div className="finding-desc">
              {weightManipCount > 0
                ? `זוהו ${weightManipCount} שינויי משקל: הגדלת משקל פעילויות שהסתיימו, הפחתת משקל פעילויות קריטיות מפגרות.`
                : 'לא זוהו שינויי משקל חשודים.'}
            </div>
          </div>

          <div className={`finding-card ${lastPaper?.isPaperProgress ? 'finding-danger' : 'finding-ok'}`}>
            <div className="finding-title">Progress על נייר</div>
            <div className="finding-value">{lastPaper?.isPaperProgress ? 'כן' : 'לא'}</div>
            <div className="finding-desc">
              {lastPaper?.isPaperProgress
                ? `פעילויות שוליות מדווחות ב-${lastPaper.nonCriticalProgress.toFixed(1)}% מול נתיב קריטי ב-${lastPaper.criticalProgress.toFixed(1)}% (פער ${lastPaper.gap.toFixed(1)}%).`
                : 'לא זוהה ניפוח Progress בפעילויות שוליות.'}
            </div>
          </div>
        </div>
      </div>

      <div className="report-section">
        <h3>3. תחזית סיום</h3>
        {forecast ? (
          <div className="forecast-block">
            <div className="forecast-item">
              <span>תאריך סיום מתוכנן</span>
              <strong>{new Date(projectInfo.plannedEndDate).toLocaleDateString('he-IL')}</strong>
            </div>
            <div className="forecast-item">
              <span>תאריך סיום חזוי</span>
              <strong style={{ color: forecast.delayDays > 0 ? '#e74c3c' : '#2ecc71' }}>
                {new Date(forecast.estimatedEndDate).toLocaleDateString('he-IL')}
              </strong>
            </div>
            <div className="forecast-item">
              <span>עיכוב חזוי</span>
              <strong style={{ color: '#e74c3c' }}>
                {forecast.delayDays > 0 ? `${forecast.delayDays} ימים (${forecast.delayMonths} חודשים)` : 'אין עיכוב'}
              </strong>
            </div>
            <div className="forecast-item">
              <span>אחוז התקדמות אמיתי</span>
              <strong>{forecast.earnedPct.toFixed(1)}%</strong>
            </div>
            <div className="forecast-item">
              <span>רמת ביטחון בתחזית</span>
              <strong>{forecast.confidence}%</strong>
            </div>
          </div>
        ) : (
          <p>אין נתוני תחזית זמינים.</p>
        )}
      </div>

      <div className="report-section">
        <h3>4. המלצות</h3>
        <ol className="recommendations">
          {inflation?.totalAddedActivities > 0 && (
            <li>לדרוש מהקבלן הסבר מפורט לתוספת {inflation.totalAddedActivities} פעילויות שלא היו בלוח הזמנים הבסיסי.</li>
          )}
          {totalExtensionDays > 0 && (
            <li>לדרוש Change Order רשמי עבור כל הארכת משך, כולל ניתוח השפעה על Critical Path.</li>
          )}
          {weightManipCount > 0 && (
            <li>לאסור על שינויי משקל ללא אישור מהנדס הפרויקט ובעל הפרויקט.</li>
          )}
          {lastPaper?.isPaperProgress && (
            <li>לדרוש דיווח מפורט על כמויות מותקנות ושעות עבודה בפועל – לא להסתמך על אחוז השלמה בלבד.</li>
          )}
          {forecast?.delayDays > 30 && (
            <li>לנהל ישיבת Recovery Plan עם הקבלן לצמצום העיכוב החזוי של {forecast.delayDays} ימים.</li>
          )}
          <li>להטמיע בדיקת Progress עצמאית חודשית על ידי מהנדס אחר (Third Party Audit).</li>
        </ol>
      </div>
    </div>
  );
}
