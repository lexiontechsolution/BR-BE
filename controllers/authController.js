import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { getAuthUrl, getTokensFromCode } from '../services/googleCalendarService.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

export const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const userExists = await User.findOne({ email: normalizedEmail });

    if (userExists) {
      res.status(400).json({ message: 'User already exists' });
      return;
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        whatsappNumber: user.whatsappNumber,
        googleConnected: !!user.googleTokens,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const authUser = async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  try {
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      console.log(`Login failed: No user found for email ${email}`);
      res.status(401).json({ message: 'Invalid email or password' });
      return;
    }

    const isMatch = await user.matchPassword(password);
    if (isMatch) {
      console.log(`Login success for ${email}`);
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        whatsappNumber: user.whatsappNumber,
        googleConnected: !!user.googleTokens,
        token: generateToken(user._id),
      });
    } else {
      console.log(`Login failed: Password mismatch for ${email}`);
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        whatsappNumber: user.whatsappNumber,
        googleConnected: !!user.googleTokens,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.whatsappNumber = req.body.whatsappNumber || user.whatsappNumber;

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        whatsappNumber: updatedUser.whatsappNumber,
        token: generateToken(updatedUser._id),
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getGoogleAuthUrl = async (req, res) => {
  try {
    const url = getAuthUrl(req.user._id.toString());
    res.json({ url });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const googleCallback = async (req, res) => {
  const { code, state } = req.query;

  try {
    const tokens = await getTokensFromCode(code);
    const user = await User.findById(state);

    if (user) {
      user.googleTokens = tokens;
      await user.save();
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      res.redirect(`${frontendUrl}/dashboard?google=success`);
    } else {
      res.status(404).send('User not found');
    }
  } catch (error) {
    console.error('Callback Error:', error.message);
    res.status(500).send('Authentication failed');
  }
};
