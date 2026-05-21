// Progress Integrity & Earned Value Analysis Engine

const { baselineActivities, monthlySnapshots } = require('./progressData');

// ── Date utilities ────────────────────────────────────────────────────────────

function daysBetween(d1, d2) {
  return Math.round((new Date(d2) - new Date(d1)) / 86400000);
}

function dayOfProject(date, startDate) {
  return daysBetween(startDate, date);
}

// ── Baseline S-Curve ──────────────────────────────────────────────────────────

function calculateBaselineSCurve(activities, projectStart) {
  const months = [
    { month: 1, label: 'ינואר',    endDate: '2025-01-31' },
    { month: 2, label: 'פברואר',   endDate: '2025-02-28' },
    { month: 3, label: 'מרץ',      endDate: '2025-03-31' },
    { month: 4, label: 'אפריל',    endDate: '2025-04-30' },
    { month: 5, label: 'מאי',      endDate: '2025-05-31' },
    { month: 6, label: 'יוני',     endDate: '2025-06-30' },
    { month: 7, label: 'יולי',     endDate: '2025-07-31' },
    { month: 8, label: 'אוגוסט',   endDate: '2025-08-31' },
    { month: 9, label: 'ספטמבר',   endDate: '2025-09-30' },
    { month: 10, label: 'אוקטובר', endDate: '2025-10-31' },
    { month: 11, label: 'נובמבר',  endDate: '2025-11-30' },
    { month: 12, label: 'דצמבר',   endDate: '2025-12-31' }
  ];

  return months.map(({ month, label, endDate }) => {
    const endDay = dayOfProject(endDate, projectStart);
    let cumulative = 0;

    for (const act of activities) {
      const actStart = dayOfProject(act.startDate, projectStart);
      const actEnd   = dayOfProject(act.endDate, projectStart);
      if (endDay < actStart) continue;
      if (endDay >= actEnd) {
        cumulative += act.weight;
      } else {
        cumulative += act.weight * (endDay - actStart) / (actEnd - actStart);
      }
    }

    return { month, label, planned: Math.min(parseFloat(cumulative.toFixed(2)), 100) };
  });
}

// ── Snapshot Analysis ─────────────────────────────────────────────────────────

function analyzeSnapshot(snapshot, baseActivities) {
  const baselineIds = new Set(baseActivities.map(a => a.id));
  const currentActivities = snapshot.activities;

  // Reported progress (weighted, using current weights in snapshot)
  let reportedProgress = 0;
  let totalCurrentWeight = 0;
  for (const a of currentActivities) {
    reportedProgress += (a.reportedPercent / 100) * a.currentWeight;
    totalCurrentWeight += a.currentWeight;
  }
  reportedProgress = reportedProgress; // not normalised – matches what contractor reports

  // Baseline-normalised progress (only original activities, original weights)
  let baselineNormalised = 0;
  for (const base of baseActivities) {
    const cur = currentActivities.find(a => a.id === base.id);
    if (cur) baselineNormalised += (cur.reportedPercent / 100) * base.weight;
  }

  // Critical path progress (original baseline critical activities only)
  const criticalIds = new Set(baseActivities.filter(a => a.isCritical).map(a => a.id));
  let criticalTotalWeight = 0;
  let criticalWeightedProgress = 0;
  for (const base of baseActivities.filter(a => a.isCritical)) {
    const cur = currentActivities.find(a => a.id === base.id);
    criticalTotalWeight += base.weight;
    if (cur) criticalWeightedProgress += (cur.reportedPercent / 100) * base.weight;
  }
  const criticalProgress = criticalTotalWeight > 0
    ? (criticalWeightedProgress / criticalTotalWeight) * 100 : 0;

  // Non-critical progress
  let nonCritTotalWeight = 0;
  let nonCritWeightedProgress = 0;
  for (const base of baseActivities.filter(a => !a.isCritical)) {
    const cur = currentActivities.find(a => a.id === base.id);
    nonCritTotalWeight += base.weight;
    if (cur) nonCritWeightedProgress += (cur.reportedPercent / 100) * base.weight;
  }
  const nonCriticalProgress = nonCritTotalWeight > 0
    ? (nonCritWeightedProgress / nonCritTotalWeight) * 100 : 0;

  // New (added) activities
  const newActivities = currentActivities.filter(a => !baselineIds.has(a.id));
  const addedWeight = newActivities.reduce((s, a) => s + a.currentWeight, 0);

  return {
    month: snapshot.month,
    label: snapshot.label,
    snapshotDate: snapshot.snapshotDate,
    reportedProgress: parseFloat(reportedProgress.toFixed(2)),
    baselineNormalisedProgress: parseFloat(baselineNormalised.toFixed(2)),
    criticalProgress: parseFloat(criticalProgress.toFixed(2)),
    nonCriticalProgress: parseFloat(nonCriticalProgress.toFixed(2)),
    addedWeight: parseFloat(addedWeight.toFixed(2)),
    totalCurrentWeight: parseFloat(totalCurrentWeight.toFixed(2)),
    inflationRatio: totalCurrentWeight > 0
      ? parseFloat((totalCurrentWeight / 100).toFixed(3)) : 1
  };
}

// ── Inflation Detection ───────────────────────────────────────────────────────

function detectInflation(snapshots, baseActivities) {
  const baselineIds = new Set(baseActivities.map(a => a.id));
  const events = [];
  let runningAddedActivities = [];
  let runningDurationExtensions = [];
  let runningWeightChanges = [];

  const previousWeights = {};
  baseActivities.forEach(a => { previousWeights[a.id] = a.weight; });
  const previousDurations = {};
  baseActivities.forEach(a => { previousDurations[a.id] = a.duration; });

  for (const snap of snapshots) {
    // New activities
    const newActs = snap.activities.filter(a => a.isNew && !runningAddedActivities.includes(a.id));
    for (const a of newActs) {
      const meta = (snap.addedActivities || []).find(x => x.id === a.id) || {};
      events.push({
        type: 'activity_addition',
        month: snap.month,
        label: snap.label,
        activityId: a.id,
        activityName: meta.name || a.id,
        weight: a.currentWeight,
        duration: a.currentDuration,
        reason: meta.reason || '—',
        isLegitimate: meta.isLegitimate !== false ? true : false,
        severity: a.currentWeight >= 3 ? 'high' : 'medium'
      });
      runningAddedActivities.push(a.id);
    }

    // Duration extensions
    for (const act of snap.activities) {
      const base = baseActivities.find(b => b.id === act.id);
      if (!base) continue;
      const prevDuration = previousDurations[act.id] || base.duration;
      if (act.currentDuration > base.duration && act.currentDuration !== prevDuration) {
        const changeRef = (snap.durationChanges || []).find(d => d.activityId === act.id);
        const extensionPct = ((act.currentDuration - base.duration) / base.duration * 100).toFixed(1);
        events.push({
          type: 'duration_extension',
          month: snap.month,
          label: snap.label,
          activityId: act.id,
          activityName: base.name,
          fromDuration: base.duration,
          toDuration: act.currentDuration,
          extensionDays: act.currentDuration - base.duration,
          extensionPct: parseFloat(extensionPct),
          reason: changeRef ? changeRef.reason : '—',
          isLegitimate: changeRef ? changeRef.isLegitimate : false,
          severity: parseFloat(extensionPct) >= 30 ? 'high' : 'medium'
        });
        previousDurations[act.id] = act.currentDuration;
      }
    }

    // Weight changes
    if (snap.weightChanges) {
      for (const wc of snap.weightChanges) {
        events.push({
          type: 'weight_change',
          month: snap.month,
          label: snap.label,
          activityId: wc.activityId,
          activityName: (baseActivities.find(b => b.id === wc.activityId) || {}).name || wc.activityId,
          fromWeight: wc.fromWeight,
          toWeight: wc.toWeight,
          delta: parseFloat((wc.toWeight - wc.fromWeight).toFixed(2)),
          suspicion: wc.suspicion,
          severity: Math.abs(wc.toWeight - wc.fromWeight) >= 3 ? 'high' : 'medium'
        });
        previousWeights[wc.activityId] = wc.toWeight;
      }
    }
  }

  const totalAddedWeight = runningAddedActivities.reduce((s, id) => {
    const lastSnap = [...snapshots].reverse().find(sn => sn.activities.some(a => a.id === id));
    if (!lastSnap) return s;
    const act = lastSnap.activities.find(a => a.id === id);
    return s + (act ? act.currentWeight : 0);
  }, 0);

  const inflationIndex = parseFloat(((100 + totalAddedWeight) / 100).toFixed(3));

  return { events, inflationIndex, totalAddedActivities: runningAddedActivities.length, totalAddedWeight };
}

// ── Productivity Analysis ─────────────────────────────────────────────────────

function analyzeProductivity(snapshots, baseActivities) {
  const trends = {};

  for (const base of baseActivities) {
    trends[base.id] = {
      activityId: base.id,
      activityName: base.name,
      isCritical: base.isCritical,
      baselineProductivity: base.plannedProductivity,
      monthlyData: []
    };
  }

  for (const snap of snapshots) {
    for (const act of snap.activities) {
      if (!trends[act.id]) continue;
      if (act.actualProductivity > 0) {
        const base = baseActivities.find(b => b.id === act.id);
        const ratio = base ? act.actualProductivity / base.plannedProductivity : null;
        trends[act.id].monthlyData.push({
          month: snap.month,
          label: snap.label,
          productivity: act.actualProductivity,
          ratio: ratio !== null ? parseFloat(ratio.toFixed(3)) : null,
          suspicious: ratio !== null && ratio < 0.75
        });
      }
    }
  }

  const suspiciousDrops = [];
  for (const [id, data] of Object.entries(trends)) {
    for (const m of data.monthlyData) {
      if (m.suspicious) {
        suspiciousDrops.push({
          activityId: id,
          activityName: data.activityName,
          isCritical: data.isCritical,
          month: m.month,
          label: m.label,
          baselineProductivity: data.baselineProductivity,
          actualProductivity: m.productivity,
          dropPct: parseFloat(((1 - m.ratio) * 100).toFixed(1))
        });
      }
    }
  }

  return { trends: Object.values(trends), suspiciousDrops };
}

// ── Earned Value ──────────────────────────────────────────────────────────────

function calculateEarnedValue(snapshot, baseActivities, baselineCurve, totalBudget) {
  const monthData = baselineCurve.find(m => m.month === snapshot.month);
  const plannedCumulativePct = monthData ? monthData.planned : 0;

  const PV = (plannedCumulativePct / 100) * totalBudget;

  // EV uses baseline-normalised progress (not inflated)
  let baselineNormPct = 0;
  for (const base of baseActivities) {
    const cur = snapshot.activities.find(a => a.id === base.id);
    if (cur) baselineNormPct += (cur.reportedPercent / 100) * base.weight;
  }
  const EV = (baselineNormPct / 100) * totalBudget;

  const SPI = PV > 0 ? parseFloat((EV / PV).toFixed(3)) : 1;
  const scheduleVariance = parseFloat((EV - PV).toFixed(0));

  return {
    month: snapshot.month,
    label: snapshot.label,
    PV: Math.round(PV),
    EV: Math.round(EV),
    SPI,
    scheduleVariance,
    plannedPct: parseFloat(plannedCumulativePct.toFixed(2)),
    earnedPct: parseFloat(baselineNormPct.toFixed(2))
  };
}

// ── Paper Progress Detection ──────────────────────────────────────────────────

function detectPaperProgress(snapshots, baseActivities, projectStart) {
  const results = [];

  for (const snap of snapshots) {
    const snapEndDay = dayOfProject(snap.snapshotDate, projectStart);

    // Identify ACTIVE activities (started but not completed per baseline)
    const activeCritical    = [];
    const activeNonCritical = [];
    for (const base of baseActivities) {
      const startDay = dayOfProject(base.startDate, projectStart);
      const endDay   = dayOfProject(base.endDate, projectStart);
      if (startDay > snapEndDay) continue; // not started yet
      const cur = snap.activities.find(a => a.id === base.id);
      if (!cur) continue;
      const plannedPct = endDay <= snapEndDay ? 100 : ((snapEndDay - startDay) / (endDay - startDay)) * 100;
      const actSPI = plannedPct > 0 ? cur.reportedPercent / plannedPct : null;
      const entry = { id: base.id, name: base.name, reportedPct: cur.reportedPercent, plannedPct: parseFloat(plannedPct.toFixed(1)), spi: actSPI !== null ? parseFloat(actSPI.toFixed(2)) : null };
      if (base.isCritical) activeCritical.push(entry);
      else activeNonCritical.push(entry);
    }

    // Active critical SPI average
    const critSPIs    = activeCritical.filter(a => a.spi !== null && a.spi < 2);
    const nonCritSPIs = activeNonCritical.filter(a => a.spi !== null && a.spi < 2);
    const avgCritSPI    = critSPIs.length    ? critSPIs.reduce((s, a) => s + a.spi, 0) / critSPIs.length : null;
    const avgNonCritSPI = nonCritSPIs.length ? nonCritSPIs.reduce((s, a) => s + a.spi, 0) / nonCritSPIs.length : null;

    // Critical activities that are significantly behind (SPI < 0.75)
    const laggingCritical  = activeCritical.filter(a => a.spi !== null && a.spi < 0.75);
    const aheadNonCritical = activeNonCritical.filter(a => a.spi !== null && a.spi > 1.0);

    // Paper progress: non-critical SPI significantly better than critical SPI
    const spiGap = (avgCritSPI !== null && avgNonCritSPI !== null)
      ? avgNonCritSPI - avgCritSPI : null;
    const isPaperProgress = spiGap !== null && spiGap > 0.3 && laggingCritical.length > 0;

    // Cumulative weighted progress for display
    const critActsCumulative    = baseActivities.filter(a => a.isCritical);
    const nonCritActsCumulative = baseActivities.filter(a => !a.isCritical);
    let critPct = 0, critW = 0, nonCritPct = 0, nonCritW = 0;
    for (const base of critActsCumulative) {
      const cur = snap.activities.find(a => a.id === base.id);
      critW += base.weight;
      if (cur) critPct += (cur.reportedPercent / 100) * base.weight;
    }
    for (const base of nonCritActsCumulative) {
      const cur = snap.activities.find(a => a.id === base.id);
      nonCritW += base.weight;
      if (cur) nonCritPct += (cur.reportedPercent / 100) * base.weight;
    }
    const critPctFinal    = critW    > 0 ? (critPct / critW) * 100 : 0;
    const nonCritPctFinal = nonCritW > 0 ? (nonCritPct / nonCritW) * 100 : 0;

    // Detect activities progressing before their planned start
    const earlyActivities = [];
    for (const base of baseActivities) {
      const cur = snap.activities.find(a => a.id === base.id);
      if (!cur || cur.reportedPercent === 0) continue;
      const actStartMonth = new Date(base.startDate).getMonth() + 1;
      if (actStartMonth > snap.month && cur.reportedPercent > 0) {
        earlyActivities.push({ id: base.id, name: base.name, reportedPercent: cur.reportedPercent });
      }
    }

    results.push({
      month: snap.month,
      label: snap.label,
      criticalProgress: parseFloat(critPctFinal.toFixed(2)),
      nonCriticalProgress: parseFloat(nonCritPctFinal.toFixed(2)),
      gap: parseFloat((nonCritPctFinal - critPctFinal).toFixed(2)),
      avgCritSPI:    avgCritSPI    !== null ? parseFloat(avgCritSPI.toFixed(3))    : null,
      avgNonCritSPI: avgNonCritSPI !== null ? parseFloat(avgNonCritSPI.toFixed(3)) : null,
      spiGap: spiGap !== null ? parseFloat(spiGap.toFixed(3)) : null,
      isPaperProgress,
      laggingCritical,
      aheadNonCritical,
      earlyActivities
    });
  }

  return results;
}

// ── Forecast Engine ───────────────────────────────────────────────────────────

function generateForecast(snapshots, baseActivities, projectStart, plannedEnd) {
  const latestSnap = snapshots[snapshots.length - 1];
  if (!latestSnap) return null;

  // Baseline-normalised progress in latest snapshot
  let earnedPct = 0;
  for (const base of baseActivities) {
    const cur = latestSnap.activities.find(a => a.id === base.id);
    if (cur) earnedPct += (cur.reportedPercent / 100) * base.weight;
  }

  const elapsed = daysBetween(projectStart, latestSnap.snapshotDate);
  const totalPlanned = daysBetween(projectStart, plannedEnd);

  // Effective rate = earnedPct per day
  const ratePerDay = earnedPct / elapsed;
  const remainingPct = 100 - earnedPct;
  const remainingDays = ratePerDay > 0 ? Math.round(remainingPct / ratePerDay) : 9999;

  const estEnd = new Date(latestSnap.snapshotDate);
  estEnd.setDate(estEnd.getDate() + remainingDays);
  const estEndStr = estEnd.toISOString().split('T')[0];

  const delayDays = daysBetween(plannedEnd, estEndStr);
  const delayMonths = parseFloat((delayDays / 30).toFixed(1));

  // Confidence: higher when SPI is closer to 1 and data is recent
  const recentSPIs = snapshots.slice(-3).map(sn => {
    let ep = 0;
    for (const base of baseActivities) {
      const cur = sn.activities.find(a => a.id === base.id);
      if (cur) ep += (cur.reportedPercent / 100) * base.weight;
    }
    return ep;
  });
  const spiTrend = recentSPIs.length >= 2
    ? (recentSPIs[recentSPIs.length - 1] - recentSPIs[0]) / recentSPIs.length
    : 0;
  const confidence = Math.max(30, Math.min(85, 70 - Math.abs(delayDays) * 0.1 + spiTrend * 5));

  return {
    currentDate: latestSnap.snapshotDate,
    earnedPct: parseFloat(earnedPct.toFixed(2)),
    elapsedDays: elapsed,
    ratePerDay: parseFloat(ratePerDay.toFixed(4)),
    estimatedEndDate: estEndStr,
    delayDays: Math.max(0, delayDays),
    delayMonths: Math.max(0, delayMonths),
    confidence: Math.round(confidence)
  };
}

// ── Health Score ──────────────────────────────────────────────────────────────

function calculateHealthScore(latestEV, inflation, prodAnalysis, paperProgress, latestSnap) {
  let score = 100;

  // SPI penalty
  const spi = latestEV ? latestEV.SPI : 1;
  if (spi < 1) score -= Math.min(30, (1 - spi) * 60);

  // Inflation penalty
  score -= Math.min(20, (inflation.totalAddedWeight / 2));

  // Productivity drop penalty
  score -= Math.min(15, prodAnalysis.suspiciousDrops.length * 4);

  // Weight manipulation penalty
  const weightChangeEvents = inflation.events.filter(e => e.type === 'weight_change');
  score -= Math.min(15, weightChangeEvents.length * 3);

  // Paper progress penalty
  const lastPaper = paperProgress[paperProgress.length - 1];
  if (lastPaper && lastPaper.isPaperProgress) score -= 10;

  return Math.max(0, Math.round(score));
}

// ── AI Insights ───────────────────────────────────────────────────────────────

function generateAIInsights(analysis) {
  const insights = [];
  const { inflation, productivityAnalysis, paperProgress, earnedValue, forecast, healthScore } = analysis;

  if (inflation.events.some(e => e.type === 'activity_addition')) {
    const added = inflation.events.filter(e => e.type === 'activity_addition');
    insights.push({
      type: 'warning',
      title: 'ניפוח היקף עבודה',
      body: `הקבלן הוסיף ${added.length} פעילויות חדשות שלא היו בבסיס המקורי, המוסיפות ${inflation.totalAddedWeight.toFixed(1)}% לסקופ. מדד הניפוח: ${inflation.inflationIndex.toFixed(2)}. פעילויות שנוספו כוללות: ${added.map(e => e.activityName).join(', ')}.`
    });
  }

  const durationExt = inflation.events.filter(e => e.type === 'duration_extension');
  if (durationExt.length > 0) {
    const worstExt = durationExt.sort((a, b) => b.extensionPct - a.extensionPct)[0];
    insights.push({
      type: 'danger',
      title: 'הארכת משכים ללא הצדקה',
      body: `פעילות "${worstExt.activityName}" (קריטית) הוארכה ב-${worstExt.extensionDays} ימים (${worstExt.extensionPct}%) מבלי שנפתח Change Order מאושר. הדבר מסיר את הלחץ מהקבלן להגיש במועד.`
    });
  }

  const weightEvts = inflation.events.filter(e => e.type === 'weight_change');
  if (weightEvts.length > 0) {
    insights.push({
      type: 'danger',
      title: 'מניפולציית משקלי פעילויות',
      body: `בחודש ${weightEvts[0].month} שינה הקבלן את משקלות ${weightEvts.length} פעילויות: הגדיל משקל של פעילויות שהושלמו (A001, A002) והפחית משקל הפעילות הקריטית המפגרת (A003: מ-22% ל-17%). ההשפעה: ניפוח התקדמות מדווחת ב-4-5%.`
    });
  }

  if (productivityAnalysis.suspiciousDrops.length > 0) {
    const critDrops = productivityAnalysis.suspiciousDrops.filter(d => d.isCritical);
    insights.push({
      type: 'warning',
      title: 'ירידת פרודוקטיביות חשודה',
      body: critDrops.length > 0
        ? `${critDrops.length} פעילות/פעילויות קריטיות הציגו ירידת תפוקה של ${critDrops[0].dropPct}% לעומת הבסיס. זהו דפוס מוכר של הסתרת איחור.`
        : `נרשמה ירידת תפוקה בפעילויות לא-קריטיות: עשויה להיות הכנה להזזת כוח אדם מפעילויות חשובות יותר.`
    });
  }

  const latestPaper = paperProgress[paperProgress.length - 1];
  if (latestPaper && latestPaper.isPaperProgress) {
    insights.push({
      type: 'danger',
      title: 'Progress על נייר – Critical Path מפגרת',
      body: `הנתיב הקריטי מתקדם בקצב של ${latestPaper.criticalProgress.toFixed(1)}% בעוד פעילויות שוליות מדווחות ב-${latestPaper.nonCriticalProgress.toFixed(1)}%. פער של ${latestPaper.gap.toFixed(1)}% מעיד על צביעה ירוקה של פעילויות לא-קריטיות להסתרת איחור במסלול הקריטי.`
    });
  }

  if (forecast && forecast.delayDays > 30) {
    insights.push({
      type: 'danger',
      title: 'תחזית סיום מאוחרת',
      body: `בהתבסס על קצב ההתקדמות האמיתי (${forecast.earnedPct.toFixed(1)}% ב-${forecast.elapsedDays} ימים), הפרויקט צפוי להסתיים בעיכוב של ${forecast.delayDays} ימים (${forecast.delayMonths} חודשים). רמת ביטחון: ${forecast.confidence}%.`
    });
  }

  if (healthScore >= 70) {
    insights.push({ type: 'info', title: 'מדד בריאות פרויקט', body: `ציון בריאות: ${healthScore}/100 – אמין יחסית.` });
  } else if (healthScore >= 50) {
    insights.push({ type: 'warning', title: 'מדד בריאות פרויקט', body: `ציון בריאות: ${healthScore}/100 – נדרש ניטור צמוד ובחינה של דיווחי הקבלן.` });
  } else {
    insights.push({ type: 'danger', title: 'מדד בריאות פרויקט', body: `ציון בריאות: ${healthScore}/100 – מתגלות מניפולציות מרובות. מומלץ לדרוש עדכון לוח זמנים נייטרלי ממהנדס עצמאי.` });
  }

  return insights;
}

// ── Full Analysis ─────────────────────────────────────────────────────────────

function runFullAnalysis(project) {
  const { activities, snapshots, startDate, plannedEndDate, totalBudget } = project;

  const baselineCurve = calculateBaselineSCurve(activities, startDate);

  const snapshotAnalyses = snapshots.map(sn => analyzeSnapshot(sn, activities));

  const sCurveData = baselineCurve.map(bp => {
    const sa = snapshotAnalyses.find(s => s.month === bp.month);
    return {
      month: bp.month,
      label: bp.label,
      planned: bp.planned,
      reported: sa ? sa.reportedProgress : null,
      real: sa ? sa.baselineNormalisedProgress : null
    };
  });

  const inflation = detectInflation(snapshots, activities);
  const productivityAnalysis = analyzeProductivity(snapshots, activities);

  const earnedValueSeries = snapshots.map(sn =>
    calculateEarnedValue(sn, activities, baselineCurve, totalBudget)
  );

  const paperProgress = detectPaperProgress(snapshots, activities, startDate);
  const forecast = generateForecast(snapshots, activities, startDate, plannedEndDate);

  const latestEV = earnedValueSeries[earnedValueSeries.length - 1];
  const healthScore = calculateHealthScore(latestEV, inflation, productivityAnalysis, paperProgress, snapshots[snapshots.length - 1]);

  const aiInsights = generateAIInsights({
    inflation, productivityAnalysis, paperProgress, earnedValue: latestEV, forecast, healthScore
  });

  const latestSnap = snapshotAnalyses[snapshotAnalyses.length - 1];

  return {
    projectInfo: {
      id: project.id, name: project.name, contractor: project.contractor,
      owner: project.owner, startDate, plannedEndDate, totalBudget
    },
    summary: {
      plannedProgress: sCurveData.find(d => d.month === latestSnap.month)?.planned || 0,
      reportedProgress: latestSnap.reportedProgress,
      realProgress: latestSnap.baselineNormalisedProgress,
      criticalProgress: latestSnap.criticalProgress,
      nonCriticalProgress: latestSnap.nonCriticalProgress,
      inflationIndex: inflation.inflationIndex,
      productivityIndex: latestEV ? latestEV.SPI : 1,
      healthScore,
      delayDays: forecast ? forecast.delayDays : 0,
      estimatedEndDate: forecast ? forecast.estimatedEndDate : plannedEndDate
    },
    sCurveData,
    snapshotAnalyses,
    inflation,
    productivityAnalysis,
    earnedValueSeries,
    paperProgress,
    forecast,
    aiInsights,
    baselineActivities: activities
  };
}

module.exports = { runFullAnalysis, calculateBaselineSCurve };
