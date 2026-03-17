import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import birthdayRoutes from './routes/birthdayRoutes.js';
import { initCronJobs } from './services/cronService.js';

dotenv.config();

console.log(`Starting server in ${process.env.NODE_ENV || 'development'} mode...`);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/birthdays', birthdayRoutes);

app.get('/', (req, res) => {
  res.send('Birthday Reminder API is running...');
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    initCronJobs();
  });
});
