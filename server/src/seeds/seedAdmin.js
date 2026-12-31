import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import User from '../models/User.js';

async function seedAdmin() {
  if (!env.mongoUri) {
    throw new Error('MONGO_URI is required in server/.env');
  }
  if (!env.adminEmail || !env.adminPassword) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required in server/.env');
  }
  if (env.adminPassword.length < 8) {
    throw new Error('ADMIN_PASSWORD must be at least 8 characters long.');
  }

  await connectDB();

  const existing = await User.findOne({ email: env.adminEmail }).select('+password');

  if (existing) {
    existing.fullName = env.adminName;
    existing.role = 'admin';
    existing.isActive = true;
    existing.password = env.adminPassword;
    await existing.save();
    console.log(`Admin account updated: ${existing.email}`);
  } else {
    const admin = await User.create({
      fullName: env.adminName,
      email: env.adminEmail,
      password: env.adminPassword,
      role: 'admin',
      isActive: true,
    });
    console.log(`Admin account created: ${admin.email}`);
  }
}

seedAdmin()
  .catch((err) => {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
