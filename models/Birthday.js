import mongoose from 'mongoose';

const birthdaySchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    name: {
      type: String,
      required: true,
    },
    dateOfBirth: {
      type: Date,
      required: true,
    },
    relationship: {
      type: String,
      required: true,
    },
    eventType: {
      type: String,
      default: 'Birthday',
    },
    phoneNumber: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const Birthday = mongoose.model('Birthday', birthdaySchema);

export default Birthday;
