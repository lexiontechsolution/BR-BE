import cron from 'node-cron';
import Birthday from '../models/Birthday.js';
import User from '../models/User.js';
import dayjs from 'dayjs';
import mongoose from 'mongoose';

export const initCronJobs = () => {
  // Run daily at 00:00
  cron.schedule('0 0 * * *', async () => {
    console.log('Running daily birthday check...');
    try {
      const today = dayjs();
      const tomorrow = dayjs().add(1, 'day');

      // We need to match the day and month
      const birthdays = await Birthday.find().populate('user', 'name email whatsappNumber');

      birthdays.forEach((b) => {
        const d = dayjs(b.dateOfBirth);
        if (d.date() === today.date() && d.month() === today.month()) {
          console.log(`Today is ${b.name}'s birthday! Sending reminder to ${b.user.email}${b.user.whatsappNumber ? ` and WhatsApp ${b.user.whatsappNumber}` : ''}`);
          // Add actual email sending logic here if needed
        } else if (d.date() === tomorrow.date() && d.month() === tomorrow.month()) {
          console.log(`Tomorrow is ${b.name}'s birthday! Sending reminder to ${b.user.email}${b.user.whatsappNumber ? ` and WhatsApp ${b.user.whatsappNumber}` : ''}`);
          // Add actual email sending logic here if needed
        }
      });
    } catch (error) {
      console.error('Error in cron job:', error);
    }
  });

  console.log('Cron jobs initialized.');
};
