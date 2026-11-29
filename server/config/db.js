const mongoose = require('mongoose');

const DEFAULT_MONGO_URI = 'mongodb+srv://alanbaker958_db_user:uTAyqFJkr5AEN8rW@cluster0.1k1bnti.mongodb.net/estate-platform?retryWrites=true&w=majority&appName=Cluster0';

let isConnecting = null;

// Ensure default administrator account exists with admin@estate.com / admin@123
async function ensureAdminAccountExists() {
  try {
    const User = require('../models/User');
    const existingAdmin = await User.findOne({ email: 'admin@estate.com' });
    if (!existingAdmin) {
      await User.create({
        name: 'Estate Administrator',
        email: 'admin@estate.com',
        password: 'admin@123',
        role: 'admin',
        phone: '+1 (212) 555-0199',
        country: 'United States',
        state: 'New York',
        city: 'New York'
      });
      console.log('Default administrator account initialized: admin@estate.com / admin@123');
    }
  } catch (err) {
    console.warn('Admin account check warning:', err.message);
  }
}

const connectDB = async () => {
  // If already connected, return existing connection
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  // If currently connecting, await existing promise
  if (isConnecting) {
    return isConnecting;
  }

  const uri = process.env.MONGO_URI || DEFAULT_MONGO_URI;

  try {
    isConnecting = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 50,
      minPoolSize: 10
    });
    const conn = await isConnecting;
    isConnecting = null;
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Ensure admin user exists in DB
    await ensureAdminAccountExists();
    
    return conn;
  } catch (error) {
    isConnecting = null;
    console.error(`Error connecting to MongoDB: ${error.message}`);
    // Do not call process.exit(1) in serverless environments (Vercel)
    throw error;
  }
};

module.exports = connectDB;
