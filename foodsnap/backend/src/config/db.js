import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod = null;

export const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodsnap';
  try {
    console.log(`[Database] Connecting to MongoDB at ${uri}...`);
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`[Database] MongoDB Connected successfully: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.warn(`[Database Warning] Could not connect to MongoDB at ${uri}: ${error.message}`);
    console.log(`[Database] Starting in-memory MongoDB...`);
    try {
      mongod = await MongoMemoryServer.create();
      const memUri = mongod.getUri();
      const conn = await mongoose.connect(memUri);
      console.log(`[Database] In-memory MongoDB running at ${memUri}`);
      console.warn(`[Database Notice] Data will NOT persist after server restart.`);
      console.warn(`[Database Notice] For persistent data, install MongoDB or set MONGODB_URI to a MongoDB Atlas URI in .env`);
      return conn;
    } catch (memError) {
      console.error(`[Database Error] In-memory MongoDB also failed: ${memError.message}`);
      return null;
    }
  }
};

export const disconnectDB = async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
};
