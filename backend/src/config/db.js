import mongoose from 'mongoose';

export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hotel_booking';

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5 seconds instead of hanging
    });

    console.log(`[MongoDB] Connected successfully: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`[MongoDB Connection Error] Could not connect to MongoDB at ${mongoUri}`);
    console.error(`Reason: ${error.message}`);
    console.warn('[MongoDB] Server will continue running, but database operations will fail until MongoDB is accessible.');
    return null;
  }
};
