const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
require('dotenv').config();

const santaRoutes = require('./routes/santaRoutes');

const app = express();

/* ---------------- MIDDLEWARE ---------------- */

// Temporary open CORS (backend-first deployment)
app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json());
app.use(cookieParser());

/* ---------------- ADMIN AUTH ---------------- */

app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;

  if (password === 'admin123') {
    res.cookie('adminToken', 'apricity_vault_access_2025', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 24 * 60 * 60 * 1000
    });

    return res.status(200).json({
      success: true,
      role: 'admin',
      message: 'Access granted'
    });
  }

  return res.status(401).json({
    success: false,
    message: 'Invalid password'
  });
});

app.post('/api/admin/logout', (req, res) => {
  res.clearCookie('adminToken');
  res.status(200).json({ message: 'Logged out successfully' });
});

/* ---------------- API ROUTES ---------------- */

app.use('/api/santas', santaRoutes);

/* ---------------- HEALTH CHECK ---------------- */

app.get('/', (req, res) => {
  res.send('Apricity Backend is running 🚀');
});

/* ---------------- DATABASE ---------------- */

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => {
    console.error('❌ Database connection error:', err.message);
    process.exit(1);
  });

/* ---------------- SERVER ---------------- */

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
