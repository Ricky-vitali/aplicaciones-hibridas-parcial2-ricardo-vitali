const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const activityRoutes = require('./routes/activity.routes');
const reservationRoutes = require('./routes/reservation.routes');
const { errorHandler } = require('./middlewares/error.middleware');

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/activities', activityRoutes);
app.use('/api/reservations', reservationRoutes);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'ReservApp API is running' });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use(errorHandler);

module.exports = app;
