import express from 'express';
import { registerUser, authUser, getUserProfile, updateUserProfile, getGoogleAuthUrl, googleCallback } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', authUser);
router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);

// Google OAuth
router.get('/google/auth', protect, getGoogleAuthUrl);
router.get('/google/callback', googleCallback);

export default router;
