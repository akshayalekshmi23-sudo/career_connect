const mongoose = require('mongoose');

let isConnected = false;
let memoryServerInstance = null;

const connectDB = async (uriOverride) => {
  const uri = uriOverride || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careerconnect';

  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // First, attempt connection to the configured URI
  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: true,
    });

    isConnected = true;
    console.log(`[MongoDB] Connected successfully to host: ${conn.connection.host}, database: ${conn.connection.name}`);
    return conn;
  } catch (err) {
    console.error(`[MongoDB] Connection error: ${err.message}`);

    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }

    // In development: automatically fall back to an in-memory MongoDB instance
    // so the server works without a local MongoDB installation.
    console.log('[MongoDB] Falling back to in-memory MongoDB for development...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServerInstance = await MongoMemoryServer.create();
      const memUri = memoryServerInstance.getUri();
      const conn = await mongoose.connect(memUri, { autoIndex: true });
      isConnected = true;
      console.log('[MongoDB] ✅ In-memory MongoDB started. All data resets on server restart.');
      console.log('[MongoDB]    To persist data, install MongoDB or use MongoDB Atlas (update MONGODB_URI in backend/.env).');
      return conn;
    } catch (memErr) {
      console.error('[MongoDB] In-memory fallback also failed:', memErr.message);
      return null;
    }
  }
};

const disconnectDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
  }
};

module.exports = { connectDB, disconnectDB };
