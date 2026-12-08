require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const connectDB = require('./config/db');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const seedData = async () => {
  await connectDB();

  await Doctor.deleteMany({});
  const doctors = await Doctor.insertMany([
    {
      name: 'Dr. Ananya Mehta',
      specialization: 'Cardiology',
      consultationFee: 800,
      isAvailable: true,
    },
    {
      name: 'Dr. Rohan Patel',
      specialization: 'General Medicine',
      consultationFee: 500,
      isAvailable: true,
    },
    {
      name: 'Dr. Kavita Shah',
      specialization: 'Dermatology',
      consultationFee: 600,
      isAvailable: true,
    },
    {
      name: 'Dr. Vikram Desai',
      specialization: 'Orthopedics',
      consultationFee: 700,
      isAvailable: false,
    },
  ]);

  // Ensure a doctor login account exists (role set directly in DB as noted in Task 3)
  const doctorEmail = 'doctor@medislot.com';
  const existingDoctor = await User.findOne({ email: doctorEmail });
  if (!existingDoctor) {
    const hashedPassword = await bcrypt.hash('Doctor@123', 10);
    await User.create({
      name: 'Dr. Ananya Mehta',
      email: doctorEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor',
    });
  }

  console.log(`Seeded ${doctors.length} doctors (including 1 unavailable) and doctor login account.`);
  await mongoose.connection.close();
};

seedData().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
