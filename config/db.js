import mongoose from 'mongoose';

const connectDB = async () => {
  const dbUri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!dbUri) {
    console.error('CRITICAL ERROR: MONGO_URI or MONGODB_URI is not defined in environment variables.');
    console.error('Please ensure you have set the database connection string in your hosting dashboard.');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(dbUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
