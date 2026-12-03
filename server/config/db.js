const mongoose = require('mongoose');

let isConnecting = null;

// Optional environment-driven admin bootstrap (never hardcode credentials in source)
async function ensureAdminAccountExists() {
  const adminEmail = process.env.ADMIN_SEED_EMAIL;
  const adminPassword = process.env.ADMIN_SEED_PASSWORD;
  if (!adminEmail || !adminPassword) {
    return;
  }

  try {
    const User = require('../models/User');
    const existingAdmin = await User.findOne({ email: adminEmail.trim().toLowerCase() });
    if (!existingAdmin) {
      await User.create({
        name: 'Estate Administrator',
        email: adminEmail.trim().toLowerCase(),
        password: adminPassword,
        role: 'admin'
      });
      console.log('Administrator account initialized from environment configuration.');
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

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI environment variable is not defined. Please set it in server/.env or your deployment environment variables.');
  }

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
