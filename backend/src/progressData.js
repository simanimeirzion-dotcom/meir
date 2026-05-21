// Mock construction project: baseline + 6 monthly snapshots with deliberate manipulation patterns

const baselineActivities = [
  {
    id: 'A001', name: 'הכנת אתר ועבודות עפר',
    startDate: '2025-01-01', endDate: '2025-02-28', duration: 59,
    plannedQuantity: 5000, unit: 'מ"ק', weight: 8, crewSize: 15,
    plannedProductivity: 84.7, isCritical: true, predecessors: [],
    cost: 6800000, wbs: '1.1'
  },
  {
    id: 'A002', name: 'עבודות בטון – יסודות',
    startDate: '2025-03-01', endDate: '2025-04-30', duration: 61,
    plannedQuantity: 2400, unit: 'מ"ק', weight: 15, crewSize: 20,
    plannedProductivity: 39.3, isCritical: true, predecessors: ['A001'],
    cost: 12750000, wbs: '1.2'
  },
  {
    id: 'A003', name: 'מבנה פלדה – שלד עיקרי',
    startDate: '2025-05-01', endDate: '2025-07-31', duration: 92,
    plannedQuantity: 850, unit: 'טון', weight: 22, crewSize: 25,
    plannedProductivity: 9.2, isCritical: true, predecessors: ['A002'],
    cost: 18700000, wbs: '2.1'
  },
  {
    id: 'A004', name: 'עבודות מסגרות ויציקות משניות',
    startDate: '2025-05-15', endDate: '2025-08-31', duration: 108,
    plannedQuantity: 1200, unit: 'מ"ק', weight: 12, crewSize: 18,
    plannedProductivity: 11.1, isCritical: false, predecessors: ['A002'],
    cost: 10200000, wbs: '2.2'
  },
  {
    id: 'A005', name: 'עבודות חשמל ואלקטרו – גלם',
    startDate: '2025-08-01', endDate: '2025-10-31', duration: 92,
    plannedQuantity: 180, unit: 'נקודות', weight: 8, crewSize: 12,
    plannedProductivity: 1.96, isCritical: true, predecessors: ['A003'],
    cost: 6800000, wbs: '3.1'
  },
  {
    id: 'A006', name: 'עבודות אינסטלציה – גלם',
    startDate: '2025-08-01', endDate: '2025-10-31', duration: 92,
    plannedQuantity: 220, unit: 'נקודות', weight: 7, crewSize: 10,
    plannedProductivity: 2.39, isCritical: false, predecessors: ['A003'],
    cost: 5950000, wbs: '3.2'
  },
  {
    id: 'A007', name: 'חיפוי חיצוני ועבודות כסות',
    startDate: '2025-09-01', endDate: '2025-11-30', duration: 91,
    plannedQuantity: 3200, unit: 'מ"ר', weight: 10, crewSize: 14,
    plannedProductivity: 35.2, isCritical: false, predecessors: ['A004'],
    cost: 8500000, wbs: '4.1'
  },
  {
    id: 'A008', name: 'גימורים פנימיים',
    startDate: '2025-10-01', endDate: '2025-12-15', duration: 76,
    plannedQuantity: 4500, unit: 'מ"ר', weight: 9, crewSize: 20,
    plannedProductivity: 59.2, isCritical: false, predecessors: ['A005', 'A006'],
    cost: 7650000, wbs: '5.1'
  },
  {
    id: 'A009', name: 'פיתוח סביבה וחניה תת-קרקעית',
    startDate: '2025-11-01', endDate: '2025-12-20', duration: 50,
    plannedQuantity: 800, unit: 'מ"ר', weight: 4, crewSize: 8,
    plannedProductivity: 16.0, isCritical: false, predecessors: ['A004'],
    cost: 3400000, wbs: '5.2'
  },
  {
    id: 'A010', name: 'בדיקות, נסיונות ואיכלוס',
    startDate: '2025-12-15', endDate: '2025-12-31', duration: 17,
    plannedQuantity: 1, unit: 'שלב', weight: 5, crewSize: 5,
    plannedProductivity: 0.059, isCritical: true, predecessors: ['A007', 'A008', 'A009'],
    cost: 4250000, wbs: '6.1'
  }
];

// Total weight = 100%

const monthlySnapshots = [
  // ─── Month 1 (Jan 31) – Normal, slight under-performance ───────────────────
  {
    snapshotId: 'S001', snapshotDate: '2025-01-31', month: 1, label: 'ינואר 2025',
    manipulationFlags: [],
    activities: [
      { id: 'A001', reportedPercent: 45, actualQuantity: 2250, currentWeight: 8,  currentDuration: 59,  crewSize: 15, actualProductivity: 75.0 },
      { id: 'A002', reportedPercent: 0,  actualQuantity: 0,    currentWeight: 15, currentDuration: 61,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A003', reportedPercent: 0,  actualQuantity: 0,    currentWeight: 22, currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A004', reportedPercent: 0,  actualQuantity: 0,    currentWeight: 12, currentDuration: 108, crewSize: 0,  actualProductivity: 0 },
      { id: 'A005', reportedPercent: 0,  actualQuantity: 0,    currentWeight: 8,  currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A006', reportedPercent: 0,  actualQuantity: 0,    currentWeight: 7,  currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A007', reportedPercent: 0,  actualQuantity: 0,    currentWeight: 10, currentDuration: 91,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A008', reportedPercent: 0,  actualQuantity: 0,    currentWeight: 9,  currentDuration: 76,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A009', reportedPercent: 0,  actualQuantity: 0,    currentWeight: 4,  currentDuration: 50,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A010', reportedPercent: 0,  actualQuantity: 0,    currentWeight: 5,  currentDuration: 17,  crewSize: 0,  actualProductivity: 0 }
    ],
    addedActivities: []
  },

  // ─── Month 2 (Feb 28) – Clean, A001 finishes on time ─────────────────────
  {
    snapshotId: 'S002', snapshotDate: '2025-02-28', month: 2, label: 'פברואר 2025',
    manipulationFlags: [],
    activities: [
      { id: 'A001', reportedPercent: 100, actualQuantity: 5000, currentWeight: 8,  currentDuration: 59,  crewSize: 15, actualProductivity: 84.7 },
      { id: 'A002', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 15, currentDuration: 61,  crewSize: 20, actualProductivity: 0 },
      { id: 'A003', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 22, currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A004', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 12, currentDuration: 108, crewSize: 0,  actualProductivity: 0 },
      { id: 'A005', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 8,  currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A006', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 7,  currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A007', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 10, currentDuration: 91,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A008', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 9,  currentDuration: 76,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A009', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 4,  currentDuration: 50,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A010', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 5,  currentDuration: 17,  crewSize: 0,  actualProductivity: 0 }
    ],
    addedActivities: []
  },

  // ─── Month 3 (Mar 31) – MANIPULATION 1: two new activities added ──────────
  {
    snapshotId: 'S003', snapshotDate: '2025-03-31', month: 3, label: 'מרץ 2025',
    manipulationFlags: ['activity_addition'],
    activities: [
      { id: 'A001', reportedPercent: 100, actualQuantity: 5000, currentWeight: 8,  currentDuration: 59,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A002', reportedPercent: 48,  actualQuantity: 1152, currentWeight: 15, currentDuration: 61,  crewSize: 20, actualProductivity: 38.4 },
      { id: 'A003', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 22, currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A004', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 12, currentDuration: 108, crewSize: 0,  actualProductivity: 0 },
      { id: 'A005', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 8,  currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A006', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 7,  currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A007', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 10, currentDuration: 91,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A008', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 9,  currentDuration: 76,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A009', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 4,  currentDuration: 50,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A010', reportedPercent: 0,   actualQuantity: 0,    currentWeight: 5,  currentDuration: 17,  crewSize: 0,  actualProductivity: 0 },
      // ── New activities – NOT in baseline ──
      { id: 'A011', reportedPercent: 100, actualQuantity: 1, currentWeight: 3,   currentDuration: 20, crewSize: 3,  actualProductivity: 0, isNew: true },
      { id: 'A012', reportedPercent: 60,  actualQuantity: 6, currentWeight: 2,   currentDuration: 15, crewSize: 2,  actualProductivity: 0, isNew: true }
    ],
    addedActivities: [
      { id: 'A011', name: 'ניהול ובקרת איכות – שלב א', weight: 3, duration: 20, reason: 'הוסף ע"י קבלן', isLegitimate: false },
      { id: 'A012', name: 'בדיקות קרקע נוספות', weight: 2, duration: 15, reason: 'הוסף ע"י קבלן', isLegitimate: false }
    ]
  },

  // ─── Month 4 (Apr 30) – MANIPULATION 2: A003 duration extended ──────────
  {
    snapshotId: 'S004', snapshotDate: '2025-04-30', month: 4, label: 'אפריל 2025',
    manipulationFlags: ['duration_extension', 'activity_addition'],
    activities: [
      { id: 'A001', reportedPercent: 100, actualQuantity: 5000, currentWeight: 8,  currentDuration: 59,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A002', reportedPercent: 100, actualQuantity: 2400, currentWeight: 15, currentDuration: 61,  crewSize: 0,  actualProductivity: 39.3 },
      // A003: duration extended 59% from 92 → 147 days (ends Oct 25 instead of Jul 31)
      { id: 'A003', reportedPercent: 10,  actualQuantity: 85,  currentWeight: 22, currentDuration: 147, crewSize: 20, actualProductivity: 5.7 },
      { id: 'A004', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 12, currentDuration: 108, crewSize: 0,  actualProductivity: 0 },
      { id: 'A005', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 8,  currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A006', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 7,  currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A007', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 10, currentDuration: 91,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A008', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 9,  currentDuration: 76,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A009', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 4,  currentDuration: 50,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A010', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 5,  currentDuration: 17,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A011', reportedPercent: 100, actualQuantity: 1,   currentWeight: 3,  currentDuration: 20,  crewSize: 0,  actualProductivity: 0, isNew: true },
      { id: 'A012', reportedPercent: 100, actualQuantity: 10,  currentWeight: 2,  currentDuration: 15,  crewSize: 0,  actualProductivity: 0, isNew: true },
      // Another new activity
      { id: 'A013', reportedPercent: 30,  actualQuantity: 3,   currentWeight: 1.5, currentDuration: 30, crewSize: 2,  actualProductivity: 0, isNew: true }
    ],
    addedActivities: [
      { id: 'A013', name: 'תיאומים מול רשויות ואישורים', weight: 1.5, duration: 30, reason: 'הוסף ע"י קבלן', isLegitimate: false }
    ],
    durationChanges: [
      { activityId: 'A003', fromDuration: 92, toDuration: 147, reason: 'קבלן מדווח על "תנאי קרקע מורכבים"', isLegitimate: false }
    ]
  },

  // ─── Month 5 (May 31) – MANIPULATION 3: weight redistribution ────────────
  {
    snapshotId: 'S005', snapshotDate: '2025-05-31', month: 5, label: 'מאי 2025',
    manipulationFlags: ['weight_change', 'duration_extension', 'productivity_drop'],
    activities: [
      { id: 'A001', reportedPercent: 100, actualQuantity: 5000, currentWeight: 10, currentDuration: 59,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A002', reportedPercent: 100, actualQuantity: 2400, currentWeight: 17, currentDuration: 61,  crewSize: 0,  actualProductivity: 0 },
      // A003: duration extended further to 165 days; weight REDUCED from 22 → 17
      { id: 'A003', reportedPercent: 18,  actualQuantity: 153, currentWeight: 17, currentDuration: 165, crewSize: 18, actualProductivity: 5.1 },
      { id: 'A004', reportedPercent: 12,  actualQuantity: 144, currentWeight: 11, currentDuration: 108, crewSize: 16, actualProductivity: 9.0 },
      { id: 'A005', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 7,  currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A006', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 6,  currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A007', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 9,  currentDuration: 91,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A008', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 8,  currentDuration: 76,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A009', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 4,  currentDuration: 50,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A010', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 4,  currentDuration: 17,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A011', reportedPercent: 100, actualQuantity: 1,   currentWeight: 3,  currentDuration: 20,  crewSize: 0,  actualProductivity: 0, isNew: true },
      { id: 'A012', reportedPercent: 100, actualQuantity: 10,  currentWeight: 2,  currentDuration: 15,  crewSize: 0,  actualProductivity: 0, isNew: true },
      { id: 'A013', reportedPercent: 100, actualQuantity: 10,  currentWeight: 1.5, currentDuration: 30, crewSize: 0,  actualProductivity: 0, isNew: true },
      // Another new activity to inflate scope further
      { id: 'A014', reportedPercent: 20,  actualQuantity: 120, currentWeight: 2,  currentDuration: 45, crewSize: 4,  actualProductivity: 0, isNew: true }
    ],
    addedActivities: [
      { id: 'A014', name: 'עבודות נגרות ועיצוב חוץ', weight: 2, duration: 45, reason: 'הוסף ע"י קבלן', isLegitimate: false }
    ],
    durationChanges: [
      { activityId: 'A003', fromDuration: 147, toDuration: 165, reason: 'קבלן מדווח על "מחסור בחומרים"', isLegitimate: false }
    ],
    weightChanges: [
      { activityId: 'A001', fromWeight: 8,  toWeight: 10, suspicion: 'הגדלת משקל פעילות שהושלמה' },
      { activityId: 'A002', fromWeight: 15, toWeight: 17, suspicion: 'הגדלת משקל פעילות שהושלמה' },
      { activityId: 'A003', fromWeight: 22, toWeight: 17, suspicion: 'הפחתת משקל פעילות קריטית מפגרת' },
      { activityId: 'A004', fromWeight: 12, toWeight: 11, suspicion: 'הפחתת משקל פעילות מפגרת' },
      { activityId: 'A005', fromWeight: 8,  toWeight: 7,  suspicion: 'הפחתת משקל פעילות עתידית קריטית' }
    ]
  },

  // ─── Month 6 (Jun 30) – MANIPULATION 4: paper progress, critical path lagging
  {
    snapshotId: 'S006', snapshotDate: '2025-06-30', month: 6, label: 'יוני 2025',
    manipulationFlags: ['paper_progress', 'critical_path_delay', 'productivity_drop'],
    activities: [
      { id: 'A001', reportedPercent: 100, actualQuantity: 5000, currentWeight: 10, currentDuration: 59,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A002', reportedPercent: 100, actualQuantity: 2400, currentWeight: 17, currentDuration: 61,  crewSize: 0,  actualProductivity: 0 },
      // A003: critical – only 32% (should be ~74% if on original 92-day plan)
      { id: 'A003', reportedPercent: 32,  actualQuantity: 272, currentWeight: 17, currentDuration: 165, crewSize: 15, actualProductivity: 4.5 },
      // A004: non-critical, inflated at 65%
      { id: 'A004', reportedPercent: 65,  actualQuantity: 780, currentWeight: 11, currentDuration: 108, crewSize: 16, actualProductivity: 7.2 },
      { id: 'A005', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 7,  currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A006', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 6,  currentDuration: 92,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A007', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 9,  currentDuration: 91,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A008', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 8,  currentDuration: 76,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A009', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 4,  currentDuration: 50,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A010', reportedPercent: 0,   actualQuantity: 0,   currentWeight: 4,  currentDuration: 17,  crewSize: 0,  actualProductivity: 0 },
      { id: 'A011', reportedPercent: 100, actualQuantity: 1,   currentWeight: 3,  currentDuration: 20,  crewSize: 0,  actualProductivity: 0, isNew: true },
      { id: 'A012', reportedPercent: 100, actualQuantity: 10,  currentWeight: 2,  currentDuration: 15,  crewSize: 0,  actualProductivity: 0, isNew: true },
      { id: 'A013', reportedPercent: 100, actualQuantity: 10,  currentWeight: 1.5, currentDuration: 30, crewSize: 0,  actualProductivity: 0, isNew: true },
      { id: 'A014', reportedPercent: 80,  actualQuantity: 480, currentWeight: 2,  currentDuration: 45,  crewSize: 4,  actualProductivity: 10.7, isNew: true }
    ],
    addedActivities: []
  }
];

const baselineProject = {
  id: 'PROJ-2025-001',
  name: 'מגדל המרכז – מתחם מגורים 18 קומות',
  contractor: 'חברת בנייה א.ב.ג בע"מ',
  owner: 'נכסים ופיתוח מ.ב בע"מ',
  engineer: 'מהנדסים יועצים ש.ד',
  startDate: '2025-01-01',
  plannedEndDate: '2025-12-31',
  totalBudget: 85000000,
  currency: 'ILS',
  activities: baselineActivities,
  snapshots: monthlySnapshots
};

module.exports = { baselineProject, baselineActivities, monthlySnapshots };
