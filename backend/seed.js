require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Shah',
    specialization: 'Dermatology',
    consultationFee: 400,
    isAvailable: true,
  },
  {
    name: 'Dr. Kavita Iyer',
    specialization: 'General Medicine',
    consultationFee: 300,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Patel',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: false,
  },
];

async function seedDatabase() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing in backend/.env');
  }

  await mongoose.connect(process.env.MONGO_URI, { dbName: 'medislot' });
  console.log('Connected to MongoDB (database: medislot) for seeding');

  await Doctor.deleteMany({});
  const insertedDoctors = await Doctor.insertMany(SEED_DOCTORS);
  console.log(`Seeded ${insertedDoctors.length} doctors (including 1 unavailable).`);

  // Ensure a demo doctor user exists for testing doctor-restricted endpoints
  const doctorEmail = 'doctor@medislot.com';
  const existingDoctorUser = await User.findOne({ email: doctorEmail });
  if (!existingDoctorUser) {
    const hashedPassword = await bcrypt.hash('doctor123', 10);
    await User.create({
      name: 'Dr. Aarav Mehta',
      email: doctorEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'doctor',
    });
    console.log('Seeded doctor login user: doctor@medislot.com / doctor123');
  } else {
    console.log('Doctor login user already exists: doctor@medislot.com');
  }

  await mongoose.disconnect();
  console.log('Database seeding completed.');
}

seedDatabase().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
