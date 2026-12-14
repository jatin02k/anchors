import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import authRoutes from '../routes/auth.js';
import turfRoutes from '../routes/turf.js';
import bookingRoutes from '../routes/booking.js';

const app = express();
const port = Number(process.env.PORT) || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});
app.use('/api/auth', authRoutes);
app.use('/api/turfs', turfRoutes);
app.use('/api/turf', turfRoutes);
app.use('/api/bookings', bookingRoutes);

app.listen(port, () => console.log(`API listening at http://localhost:${port}`));
connectDB().catch((error) => console.error('MongoDB connection failed:', error.message));
