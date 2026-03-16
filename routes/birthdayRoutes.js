import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import {
  getBirthdays,
  addBirthday,
  updateBirthday,
  deleteBirthday,
  syncAllToGoogle,
} from '../controllers/birthdayController.js';

const router = express.Router();

router.route('/').get(protect, getBirthdays).post(protect, addBirthday);
router.post('/sync', protect, syncAllToGoogle);
router.route('/:id').put(protect, updateBirthday).delete(protect, deleteBirthday);

export default router;
