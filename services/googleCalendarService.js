import { google } from 'googleapis';
import User from '../models/User.js';
import dayjs from 'dayjs';

const getClient = () => {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
};

export const getAuthUrl = (state) => {
  const client = getClient();
  const scopes = [
    'https://www.googleapis.com/auth/calendar.events',
    'https://www.googleapis.com/auth/userinfo.profile',
    'https://www.googleapis.com/auth/userinfo.email',
  ];

  return client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent',
    state: state,
  });
};

export const getTokensFromCode = async (code) => {
  const client = getClient();
  const { tokens } = await client.getToken(code);
  return tokens;
};

export const syncEventToGoogle = async (userId, event) => {
  const user = await User.findById(userId);
  if (!user || !user.googleTokens) {
    throw new Error('User not connected to Google Calendar');
  }

  const client = getClient();
  client.setCredentials(user.googleTokens);

  // Refresh token if expired
  client.on('tokens', async (tokens) => {
    if (tokens.refresh_token) {
      user.googleTokens.refresh_token = tokens.refresh_token;
    }
    user.googleTokens.access_token = tokens.access_token;
    user.googleTokens.expiry_date = tokens.expiry_date;
    await user.save();
  });

  const calendar = google.calendar({ version: 'v3', auth: client });

  const summary = `${event.eventType || 'Birthday'}: ${event.name}`;
  const startYear = dayjs().year();
  const date = dayjs(event.dateOfBirth).year(startYear).startOf('day');
  
  const googleEvent = {
    summary: summary,
    description: event.notes || `Remember to wish ${event.name}!`,
    start: {
      date: date.format('YYYY-MM-DD'),
    },
    end: {
      date: date.add(1, 'day').format('YYYY-MM-DD'),
    },
    recurrence: ['RRULE:FREQ=YEARLY'],
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'popup', minutes: 24 * 60 }, // 1 day before
        { method: 'popup', minutes: 10 },    // 10 mins before
      ],
    },
  };

  try {
    const response = await calendar.events.insert({
      calendarId: 'primary',
      resource: googleEvent,
    });
    return response.data;
  } catch (error) {
    console.error('Google Calendar Sync Error:', error.message);
    throw error;
  }
};
