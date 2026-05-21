const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const { listings, messages } = require('./db');
const { baselineProject } = require('./progressData');
const { runFullAnalysis } = require('./progressEngine');

const app = express();
app.use(cors());
app.use(express.json());

// GET all listings with optional filters
app.get('/api/listings', (req, res) => {
  const { city, minPrice, maxPrice, rooms, type, furnished, parking, availableBefore } = req.query;
  let result = [...listings];

  if (city) result = result.filter(l => l.city.includes(city) || l.address.includes(city));
  if (minPrice) result = result.filter(l => l.price >= Number(minPrice));
  if (maxPrice) result = result.filter(l => l.price <= Number(maxPrice));
  if (rooms) result = result.filter(l => l.rooms === Number(rooms));
  if (type) result = result.filter(l => l.type === type);
  if (furnished === 'true') result = result.filter(l => l.furnished);
  if (parking === 'true') result = result.filter(l => l.parking);
  if (availableBefore) result = result.filter(l => l.availableFrom && l.availableFrom <= availableBefore);

  result.sort((a, b) => new Date(b.postedAt) - new Date(a.postedAt));
  res.json(result);
});

// GET single listing
app.get('/api/listings/:id', (req, res) => {
  const listing = listings.find(l => l.id === req.params.id);
  if (!listing) return res.status(404).json({ error: 'מודעה לא נמצאה' });
  res.json(listing);
});

// POST new listing
app.post('/api/listings', (req, res) => {
  const required = ['title', 'price', 'rooms', 'size', 'address', 'city', 'ownerName', 'ownerPhone', 'ownerEmail'];
  for (const field of required) {
    if (!req.body[field]) return res.status(400).json({ error: `שדה חובה חסר: ${field}` });
  }

  const listing = {
    id: uuidv4(),
    ...req.body,
    postedAt: new Date().toISOString(),
    type: req.body.type || 'apartment',
    parking: Boolean(req.body.parking),
    elevator: Boolean(req.body.elevator),
    furnished: Boolean(req.body.furnished),
    images: req.body.images || [],
  };
  listings.push(listing);
  res.status(201).json(listing);
});

// DELETE listing
app.delete('/api/listings/:id', (req, res) => {
  const idx = listings.findIndex(l => l.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'מודעה לא נמצאה' });
  listings.splice(idx, 1);
  res.json({ success: true });
});

// POST contact message
app.post('/api/messages', (req, res) => {
  const { listingId, senderName, senderPhone, senderEmail, message } = req.body;
  if (!listingId || !senderName || !senderEmail || !message) {
    return res.status(400).json({ error: 'נא למלא את כל שדות החובה' });
  }
  const listing = listings.find(l => l.id === listingId);
  if (!listing) return res.status(404).json({ error: 'מודעה לא נמצאה' });

  const msg = {
    id: uuidv4(),
    listingId,
    listingTitle: listing.title,
    ownerEmail: listing.ownerEmail,
    ownerName: listing.ownerName,
    senderName,
    senderPhone: senderPhone || '',
    senderEmail,
    message,
    sentAt: new Date().toISOString(),
    read: false,
  };
  messages.push(msg);
  res.status(201).json({ success: true, messageId: msg.id });
});

// GET messages for a listing (owner view)
app.get('/api/messages/:listingId', (req, res) => {
  const result = messages.filter(m => m.listingId === req.params.listingId);
  res.json(result);
});

// ── Progress Integrity API ────────────────────────────────────────────────────

// Full analysis (cached per process – recalculate on demand)
let _analysisCache = null;
function getAnalysis() {
  if (!_analysisCache) _analysisCache = runFullAnalysis(baselineProject);
  return _analysisCache;
}

app.get('/api/progress/project', (req, res) => {
  res.json(getAnalysis());
});

app.get('/api/progress/scurve', (req, res) => {
  const { sCurveData } = getAnalysis();
  res.json(sCurveData);
});

app.get('/api/progress/summary', (req, res) => {
  const { summary, projectInfo } = getAnalysis();
  res.json({ summary, projectInfo });
});

app.get('/api/progress/snapshot/:month', (req, res) => {
  const month = parseInt(req.params.month, 10);
  const analysis = getAnalysis();
  const snap = analysis.snapshotAnalyses.find(s => s.month === month);
  if (!snap) return res.status(404).json({ error: 'חודש לא נמצא' });
  const ev = analysis.earnedValueSeries.find(e => e.month === month);
  const paper = analysis.paperProgress.find(p => p.month === month);
  res.json({ snapshot: snap, earnedValue: ev, paperProgress: paper });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
