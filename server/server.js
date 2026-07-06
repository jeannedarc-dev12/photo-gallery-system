const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = require('./config/database');
const authRoutes = require('./routes/auth');
const photoRoutes = require('./routes/photos');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);
app.use('/api/photos', photoRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File too large. Maximum size is 20MB.'
    });
  }

  if (err.message && err.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  res.status(500).json({
    success: false,
    message: 'Something went wrong!'
  });
});

const initializeAdmin = async () => {
  try {
    const [admins] = await pool.execute(
      'SELECT * FROM admins WHERE username = ?',
      [process.env.ADMIN_USERNAME || 'admin']
    );

    if (admins.length === 0) {
      const hashedPassword = await bcrypt.hash(
        process.env.ADMIN_PASSWORD || 'admin123',
        10
      );

      await pool.execute(
        'INSERT INTO admins (username, password) VALUES (?, ?)',
        [process.env.ADMIN_USERNAME || 'admin', hashedPassword]
      );

      console.log('Default admin account created');
    }
  } catch (error) {
    console.error('Error initializing admin:', error);
  }
};

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);

  try {
    await pool.execute('SELECT 1');
    console.log('Database connected successfully');
    await initializeAdmin();
  } catch (error) {
    console.error('Database connection failed:', error.message);
    console.log('Please make sure MySQL is running and the database is created.');
  }
});

module.exports = app;
