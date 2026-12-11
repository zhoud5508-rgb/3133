require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.VULN_PORT || 3001;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    name: 'htg_sid',
    secret: 'hardcoded_weak_secret',
    resave: true,
    saveUninitialized: true,
    cookie: {
      httpOnly: false,
      secure: false,
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

app.post('/api/v1/login', (req, res) => {
  const { username, role } = req.body;
  req.session.user = username || 'dr.smith';
  req.session.role = role || 'doctor';
  res.json({
    message: `Logged in as ${req.session.user} (${req.session.role})`,
    user: req.session.user,
    role: req.session.role,
  });
});

app.get('/api/v1/clinical/search', async (req, res) => {
  const keyword = req.query.q || '';
  const sql = `SELECT id, patient_name, diagnosis, doctor_notes FROM clinical_records WHERE diagnosis ILIKE '%${keyword}%'`;
  console.log('[VULN SQL EXECUTED]:', sql);

  try {
    const result = await pool.query(sql);
    res.json({ executedQuery: sql, count: result.rows.length, results: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message, executedQuery: sql });
  }
});

app.get('/api/v1/prescriptions/notes', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, patient_name, medication, note, created_by, created_at FROM prescriptions ORDER BY id DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/v1/prescriptions/notes', async (req, res) => {
  const { patient_name, medication, note } = req.body;
  const author = req.session.user || 'rogue.provider';

  try {
    const result = await pool.query(
      'INSERT INTO prescriptions (patient_name, medication, note, created_by) VALUES ($1, $2, $3, $4) RETURNING *',
      [patient_name || 'Ahmad Ali', medication || 'Amoxicillin 500mg', note || '', author]
    );
    res.status(201).json({ message: 'Prescription note saved (unfiltered).', item: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/v1/prescriptions/reset', async (req, res) => {
  try {
    await pool.query('DELETE FROM prescriptions WHERE id > 2');
    res.json({ message: 'Demo prescriptions reset to clean initial state.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`==========================================================`);
  console.log(`[VULNERABLE APP] Running at http://localhost:${PORT}`);
  console.log(`Member 2 Demo: Flaw 2 (Dynamic SQLi) & Flaw 3 (Stored XSS)`);
  console.log(`==========================================================`);
});
