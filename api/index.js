const express = require('express');
const path = require('path');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const authRoutes = require('../src/routes/authRoutes');
const noteRoutes = require('../src/routes/noteRoutes');
const { errorHandler } = require('../src/middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'semprep' });
});

app.use('/api/auth', authRoutes);
app.use('/api/notes', noteRoutes);

const publicPath = path.join(__dirname, '..', 'public');
app.use(express.static(publicPath));

app.get('/dashboard', (_req, res) => {
  res.sendFile(path.join(publicPath, 'dashboard.html'));
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

app.use(errorHandler);

if (process.env.VERCEL !== '1') {
  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`SemPrep running on port ${port}`);
  });
}

module.exports = app;
