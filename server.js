const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const path = require('path');
require('dotenv').config();

const santaRoutes = require('./routes/santaRoutes');

const app = express();

// --- Middleware ---
app.use(cors({
  origin: true,        // ✅ allow all origins temporarily
  credentials: true
}));


app.use(express.json());
app.use(cookieParser());

// --- Admin Authentication ---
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
      message: 'Access granted to the archives.'
    });
  }

  return res.status(401).json({ success: false, message: 'Invalid Vault Key.' });
});

app.post('/api/admin/logout', (req, res) => {
  res.clearCookie('adminToken');
  res.status(200).json({ message: 'Logged out successfully' });
});

// --- API Routes ---
app.use('/api/santas', santaRoutes);

// --- Frontend serving (ONLY if monorepo) ---
if (process.env.NODE_ENV === 'production') {
  app.use(express.static('client/dist')); // Vite

  app.get('*', (req, res) => {
    res.sendFile(path.resolve(__dirname, 'client', 'dist', 'index.html'));
  });
}

// --- DB ---
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => {
    console.error('❌ Database connection error:', err.message);
    process.exit(1);
  });

// --- Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on port ${PORT}`);
});
