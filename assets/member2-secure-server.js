require('dotenv').config();
const express = require('express');
const session = require('express-session');
const helmet = require('helmet');
const crypto = require('crypto');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.SECURE_PORT || 3002;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
      },
    },
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    name: 'htg_sid',
    secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 60 * 1000, 
    },
  })
);

app.post('/api/v1/login', (req, res) => {
  const { username, role } = req.body;
  const safeUser = /^[a-zA-Z0-9._-]{3,30}$/.test(username) ? username : 'dr.smith';
  const safeRole = ['doctor', 'patient'].includes(role) ? role : 'doctor';

  req.session.regenerate((err) => {
    if (err) {
      return res.status(500).json({ error: 'Session regeneration failed.' });
    }
    req.session.user = safeUser;
    req.session.role = safeRole;

    res.json({
      message: `Securely logged in as ${safeUser} (${safeRole}) with regenerated Session ID.`,
      user: safeUser,
      role: safeRole,
    });
  });
});

app.get('/api/v1/clinical/search', async (req, res) => {
  const keyword = (req.query.q || '').trim();

  if (!/^[a-zA-Z0-9\s\-]{1,100}$/.test(keyword)) {
    return res.status(400).json({
      error: 'Input Validation Rejected: Keyword must be 1-100 alphanumeric characters.',
    });
  }

  const sql = 'SELECT id, patient_name, diagnosis, doctor_notes FROM clinical_records WHERE diagnosis ILIKE $1';
  const params = [`%${keyword}%`];

  try {
    const result = await pool.query(sql, params);
    res.json({
      queryType: 'Parameterized Prepared Statement ($1)',
      count: result.rows.length,
      results: result.rows,
    });
  } catch (err) {
    res.status(500).json({ error: 'Internal database query error.' });
  }
});

app.get('/api/v1/prescriptions/notes', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, patient_name, medication, note, created_by, created_at FROM prescriptions ORDER BY id DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch prescriptions.' });
  }
});

app.post('/api/v1/prescriptions/notes', async (req, res) => {
  const author = req.session.user || 'dr.smith';
  const patientName = (req.body.patient_name || '').trim();
  const medication = (req.body.medication || '').trim();
  const note = (req.body.note || '').trim();

  const safeTextRegex = /^[a-zA-Z0-9\s.,;:()\-/]{1,500}$/;
  if (!safeTextRegex.test(patientName) || !safeTextRegex.test(medication) || !safeTextRegex.test(note)) {
    return res.status(400).json({
      error: `Input Validation Rejected: HTML tags or special script characters (<, >, ", ') are prohibited.`,
    });
  }

  try {
    const result = await pool.query(
      'INSERT INTO prescriptions (patient_name, medication, note, created_by) VALUES ($1, $2, $3, $4) RETURNING *',
      [patientName, medication, note, author]
    );
    res.status(201).json({ message: 'Prescription note validated and saved securely.', item: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save prescription note.' });
  }
});

app.post('/api/v1/prescriptions/reset', async (req, res) => {
  try {
    await pool.query('DELETE FROM prescriptions WHERE id > 2');
    res.json({ message: 'Demo prescriptions reset.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset prescriptions.' });
  }
});

app.listen(PORT, () => {
  console.log(`==========================================================`);
  console.log(`[SECURE APP] Running at http://localhost:${PORT}`);
  console.log(`Mitigated: Prepared Statements ($1), Output Encoding, CSP, HttpOnly Cookies`);
  console.log(`==========================================================`);
});
