const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const dashboardRoutes = require('./routes/dashboard');

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(',') : '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'OK', time: new Date().toISOString() }));

// Connect to MongoDB Atlas
mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('✅ MongoDB Atlas connected');

    const User = require('./models/User');
    const Settings = require('./models/Settings');
    const bcrypt = require('bcryptjs');

    // Seed admin user if not present
    const existing = await User.findOne({ username: 'admin' });
    if (!existing) {
      const hash = await bcrypt.hash('admin123', 10);
      await User.create({
        username: 'admin',
        password: hash,
        name: 'Admin User',
        role: 'admin',
        email: 'admin@school.edu'
      });
      console.log('✅ Admin user created  →  username: admin  password: admin123');
      console.log('   ⚠️  Change the password immediately after first login!');
    }

    // Seed admission number config
    const cfg = await Settings.findOne({ key: 'admissionNumberConfig' });
    if (!cfg) {
      await Settings.create({
        key: 'admissionNumberConfig',
        value: {
          prefix: 'ADM',
          startNumber: 1,
          currentNumber: 1,
          year: new Date().getFullYear()
        }
      });
      console.log('✅ Admission number config initialized  →  first number: ADM' + new Date().getFullYear() + '0001');
    }
  })
  .catch(err => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
