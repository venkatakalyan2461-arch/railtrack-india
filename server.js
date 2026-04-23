process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const express = require('express');
const axios   = require('axios');
const path    = require('path');

const app  = express();
const PORT = 3000;

const RAPIDAPI_KEY  = '2ee7844988mshfddb4d2e7fff858p126e3ejsne66db0780dc6';
const RAPIDAPI_HOST = 'indian-railway-irctc.p.rapidapi.com';

const headers = {
  'Content-Type'    : 'application/json',
  'x-rapid-api'     : 'rapid-api-database',
  'x-rapidapi-host' : RAPIDAPI_HOST,
  'x-rapidapi-key'  : RAPIDAPI_KEY
};

// Serve frontend
// Allow requests from Netlify and any origin
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

app.use(express.static(path.join(__dirname, 'public')));

// ── DEBUG ROUTE ──
// Usage: http://localhost:3000/debug?train=12712&date=20260421
app.get('/debug', async (req, res) => {
  const train = req.query.train || '12051';
  const date  = req.query.date  || '20260421';
  try {
    const r = await axios.get(`https://${RAPIDAPI_HOST}/api/trains/v1/train/status`, {
      headers,
      params: { departure_date: date, isH5: 'true', client: 'web', train_number: train }
    });
    res.json({ success: true, status: r.status, data: r.data });
  } catch (e) {
    res.json({ success: false, httpStatus: e.response?.status, errorMessage: e.message, apiResponse: e.response?.data });
  }
});

// ── LIVE TRAIN STATUS ─────────────────────────────────
app.get('/api/livetrainstatus', async (req, res) => {
  const { train, date } = req.query;
  if (!train || !date) return res.status(400).json({ error: 'Missing: train, date' });
  try {
    const r = await axios.get(`https://${RAPIDAPI_HOST}/api/trains/v1/train/status`, {
      headers,
      params: { departure_date: date, isH5: 'true', client: 'web', train_number: train }
    });
    res.json(r.data);
  } catch (e) {
    console.error('Live status error:', e.response?.status, e.response?.data || e.message);
    res.status(500).json({ error: e.response?.data || e.message });
  }
});

// ── PNR STATUS ────────────────────────────────────────
app.get('/api/pnr', async (req, res) => {
  const { pnr } = req.query;
  if (!pnr) return res.status(400).json({ error: 'Missing: pnr' });
  try {
    const r = await axios.get(`https://${RAPIDAPI_HOST}/api/trains/v1/pnr/status`, {
      headers,
      params: { pnr_number: pnr, isH5: 'true', client: 'web' }
    });
    res.json(r.data);
  } catch (e) {
    console.error('PNR error:', e.response?.status, e.response?.data || e.message);
    res.status(500).json({ error: e.response?.data || e.message });
  }
});

// ── TRAINS BETWEEN STATIONS ───────────────────────────
app.get('/api/trainsbetween', async (req, res) => {
  const { from, to, date } = req.query;
  if (!from || !to || !date) return res.status(400).json({ error: 'Missing: from, to, date' });
  try {
    const r = await axios.get(`https://${RAPIDAPI_HOST}/api/trains/v1/station/trainsBetweenStations`, {
      headers,
      params: { from_station_code: from, to_station_code: to, date_of_journey: date, isH5: 'true', client: 'web' }
    });
    res.json(r.data);
  } catch (e) {
    console.error('Between error:', e.response?.status, e.response?.data || e.message);
    res.status(500).json({ error: e.response?.data || e.message });
  }
});

// ── TRAIN SEARCH BY NAME OR NUMBER ───────────────────
// GET /api/searchtrain?q=rajdhani
app.get('/api/searchtrain', async (req, res) => {
  const { q } = req.query;
  if (!q || q.length < 2) return res.json({ body: { trains: [] } });
  try {
    const r = await axios.get(`https://${RAPIDAPI_HOST}/api/trains/v1/train/search`, {
      headers,
      params: { query: q, isH5: 'true', client: 'web' }
    });
    res.json(r.data);
  } catch (e) {
    console.error('Train search error:', e.response?.status);
    res.json({ body: { trains: [] } });
  }
});

app.listen(PORT, () => {
  console.log(`\n✅  RailTrack server → http://localhost:${PORT}`);
  console.log(`   Debug → http://localhost:${PORT}/debug?train=12051&date=20260422\n`);

  // Keep Render awake — ping every 14 minutes
  const RENDER_URL = process.env.RENDER_EXTERNAL_URL;
  if (RENDER_URL) {
    setInterval(async () => {
      try {
        await axios.get(RENDER_URL + '/health');
        console.log('Keep-alive ping sent');
      } catch(e) {
        console.log('Keep-alive failed:', e.message);
      }
    }, 14 * 60 * 1000);
  }
});

// Health check endpoint
app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
