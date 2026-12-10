const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const customerRoutes = require('./routes/customerRoutes');
const pharmacyRoutes = require('./routes/pharmacyRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok', name: 'MediFind Fullstack' }));
app.use('/api/auth', authRoutes);
app.use('/api/medicines', customerRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
