require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const readline = require('readline');
const User = require('../models/User');

const input = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question) => {
  return new Promise((resolve) => {
    input.question(question, (answer) => {
      resolve(answer.trim());
    });
  });
};

const createFirstStaff = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from the server .env file.');
    }

    await mongoose.connect(process.env.MONGO_URI);

    const existingStaff = await User.findOne({ role: 'staff' });

    if (existingStaff) {
      throw new Error('A Staff account already exists. First Staff setup is already complete.');
    }

    console.log('\nCreate the first Staff manager account\n');

    const name = await ask('Staff name: ');
    const email = (await ask('Staff email: ')).toLowerCase();
    const password = await ask('Temporary password: ');

    if (!name || !email || !password) {
      throw new Error('All fields are required.');
    }

    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters.');
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error('This email is already registered.');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const staff = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'staff',
      canManageStaff: true,
      mustChangePassword: false,
      isBlocked: false,
    });

    console.log('\nFirst Staff account created successfully!');
    console.log('Name:', staff.name);
    console.log('Email:', staff.email);
    console.log('This account can manage other Staff members.');
  } catch (error) {
    console.log('\nSetup failed:', error.message);
  } finally {
    input.close();
    await mongoose.disconnect();
  }
};

createFirstStaff();
