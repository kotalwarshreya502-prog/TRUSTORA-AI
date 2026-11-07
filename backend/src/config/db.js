import mongoose from 'mongoose';

let connected = false;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/trustora';
  
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 15000,
    });
    connected = true;
    console.log(`[TRUSTORA Database] MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    connected = false;
    // Disable buffering so operations don't hang if disconnected
    mongoose.set('bufferCommands', false);
    console.warn(`[TRUSTORA Database] MongoDB connection failed (${error.message}). Activating Unified Hybrid Data Store.`);
    return false;
  }
};

export const isDbConnected = () => mongoose.connection && mongoose.connection.readyState === 1;
