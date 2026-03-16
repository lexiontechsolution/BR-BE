import Birthday from '../models/Birthday.js';
import dayjs from 'dayjs';
import { syncEventToGoogle } from '../services/googleCalendarService.js';

// ... other existing controllers (getBirthdays, addBirthday, updateBirthday, deleteBirthday)

export const syncAllToGoogle = async (req, res) => {
  try {
    const events = await Birthday.find({ user: req.user._id });
    
    if (events.length === 0) {
      return res.status(400).json({ message: 'No events found to sync' });
    }

    const results = [];
    for (const event of events) {
      try {
        await syncEventToGoogle(req.user._id, event);
        results.push({ id: event._id, status: 'success' });
      } catch (error) {
        results.push({ id: event._id, status: 'failed', error: error.message });
      }
    }

    res.json({ message: 'Sync process completed', results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user birthdays
// @route   GET /api/birthdays
// @access  Private
export const getBirthdays = async (req, res) => {
  try {
    const birthdays = await Birthday.find({ user: req.user._id }).sort({ dateOfBirth: 1 });
    res.json(birthdays);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a birthday
// @route   POST /api/birthdays
// @access  Private
export const addBirthday = async (req, res) => {
  const { name, dateOfBirth, relationship, eventType, phoneNumber, notes } = req.body;

  try {
    const birthday = new Birthday({
      user: req.user._id,
      name,
      dateOfBirth,
      relationship,
      eventType,
      phoneNumber,
      notes,
    });

    const createdBirthday = await birthday.save();
    res.status(201).json(createdBirthday);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a birthday
// @route   PUT /api/birthdays/:id
// @access  Private
export const updateBirthday = async (req, res) => {
  const { name, dateOfBirth, relationship, eventType, phoneNumber, notes } = req.body;

  try {
    const birthday = await Birthday.findById(req.params.id);

    if (birthday && birthday.user.toString() === req.user._id.toString()) {
      birthday.name = name || birthday.name;
      birthday.dateOfBirth = dateOfBirth || birthday.dateOfBirth;
      birthday.relationship = relationship || birthday.relationship;
      birthday.eventType = eventType || birthday.eventType;
      birthday.phoneNumber = phoneNumber || birthday.phoneNumber;
      birthday.notes = notes || birthday.notes;

      const updatedBirthday = await birthday.save();
      res.json(updatedBirthday);
    } else {
      res.status(404).json({ message: 'Birthday not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a birthday
// @route   DELETE /api/birthdays/:id
// @access  Private
export const deleteBirthday = async (req, res) => {
  try {
    const birthday = await Birthday.findById(req.params.id);

    if (birthday && birthday.user.toString() === req.user._id.toString()) {
      await Birthday.deleteOne({ _id: req.params.id });
      res.json({ message: 'Birthday removed' });
    } else {
      res.status(404).json({ message: 'Birthday not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
