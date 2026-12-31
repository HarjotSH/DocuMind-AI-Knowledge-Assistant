const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoURL = process.env.MONGODB_URL || process.env.MONGO_URI;

  if (!mongoURL) {
    throw new Error('MONGODB_URL is required. Add it to backend/.env.');
  }

  try {
    await mongoose.connect(mongoURL, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log('MongoDB connected successfully.');
    return mongoose.connection;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    throw error;
  }
};

module.exports = connectDB;
