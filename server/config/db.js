const mongoose = require('mongoose');

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/shopsphere';

const connectDB = async (uri) => {
  let mongoUri = uri || process.env.MONGO_URI;
  if (!mongoUri) {
    mongoUri = DEFAULT_URI;
    console.warn(
      `[ShopSphere] WARNING: MONGO_URI is not set — falling back to ${DEFAULT_URI}.\n` +
        '  For a real setup, copy server/.env.example to server/.env and set MONGO_URI there.'
    );
  }
  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    // Turn the raw driver error into something a human can act on.
    throw new Error(
      `Could not connect to MongoDB (${mongoUri}). ` +
        'Is MongoDB running and is MONGO_URI correct in server/.env? ' +
        `Driver said: ${err.message}`
    );
  }
};

module.exports = connectDB;
