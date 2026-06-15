require('dotenv').config();

const mongoose = require('mongoose');
const User = require('../src/models/User');

const TEMP_PASSWORD = process.env.APPROVED_USER_TEMP_PASSWORD || 'ChangeMe@123';

const approvedUsers = [
  {
    name: 'Admin',
    email: 'admin@gmail.com',
    role: 'admin',
  },
  {
    name: 'Anu Cse',
    email: 'anitapandey7218@gmail.com',
    role: 'department',
  },
  {
    name: 'ECE Department Head',
    email: 'hod.ece@gmail.com',
    role: 'department',
  },
  {
    name: 'Mechanical Department Head',
    email: 'hod.me@gmail.com',
    role: 'department',
  },
  {
    name: 'Rahul',
    email: 'gehu.rahulpandey.d2@gmail.com',
    role: 'teacher',
  },
  {
    name: 'Teacher Two',
    email: 'teacher2@gmail.com',
    role: 'teacher',
  },
];

const approvedRoles = new Set(['teacher', 'department', 'admin']);

const normalizeEmail = (email) => String(email || '').trim().toLowerCase();

const validateUsers = () => {
  const seenEmails = new Set();

  approvedUsers.forEach((user, index) => {
    const email = normalizeEmail(user.email);

    if (!user.name || !email || !approvedRoles.has(user.role)) {
      throw new Error(`Invalid approved user at index ${index}`);
    }

    if (seenEmails.has(email)) {
      throw new Error(`Duplicate approved email: ${email}`);
    }

    seenEmails.add(email);
  });
};

const seedApprovedUsers = async () => {
  validateUsers();

  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to MongoDB database: ${mongoose.connection.name}`);

  const results = [];

  for (const approvedUser of approvedUsers) {
    const email = normalizeEmail(approvedUser.email);
    const existingUser = await User.findOne({ email }).select('+otp +otpExpiresAt');

    if (existingUser?.isEmailVerified) {
      results.push(`SKIPPED verified ${existingUser.role}: ${email}`);
      continue;
    }

    if (existingUser && existingUser.role !== approvedUser.role) {
      results.push(`SKIPPED role mismatch (${existingUser.role} in DB, ${approvedUser.role} in seed): ${email}`);
      continue;
    }

    if (existingUser) {
      existingUser.name = approvedUser.name;
      existingUser.password = TEMP_PASSWORD;
      existingUser.role = approvedUser.role;
      existingUser.isEmailVerified = false;
      existingUser.otp = undefined;
      existingUser.otpExpiresAt = undefined;
      await existingUser.save();
      results.push(`UPDATED ${approvedUser.role}: ${email}`);
      continue;
    }

    await User.create({
      name: approvedUser.name,
      email,
      password: TEMP_PASSWORD,
      role: approvedUser.role,
      isEmailVerified: false,
    });

    results.push(`CREATED ${approvedUser.role}: ${email}`);
  }

  results.forEach((result) => console.log(result));
  console.log('Approved user seed finished.');
};

if (require.main === module) {
  seedApprovedUsers()
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await mongoose.disconnect();
    });
}

module.exports = {
  TEMP_PASSWORD,
  approvedUsers,
  normalizeEmail,
  validateUsers,
  seedApprovedUsers,
};
