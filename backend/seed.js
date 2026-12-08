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
    email: 'aarav.mehta@medislot.com',
    phone: '9876543211',
  },
  {
    name: 'Dr. Priya Shah',
    specialization: 'Dermatology',
    consultationFee: 400,
    isAvailable: true,
    email: 'priya.shah@medislot.com',
    phone: '9876543212',
  },
  {
    name: 'Dr. Kavita Iyer',
    specialization: 'General Medicine',
    consultationFee: 300,
    isAvailable: true,
    email: 'kavita.iyer@medislot.com',
    phone: '9876543213',
  },
  {
    name: 'Dr. Rohan Patel',
    specialization: 'Orthopedics',
    consultationFee: 600,
    isAvailable: false,
    email: 'rohan.patel@medislot.com',
    phone: '9876543214',
  },
];

async function seedDatabase() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing in backend/.env');
  }

  await mongoose.connect(process.env.MONGO_URI, { dbName: 'medislot' });
  console.log('Connected to MongoDB (database: medislot) for seeding');

  await Doctor.deleteMany({});
  const insertedDoctors = await Doctor.insertMany(
    SEED_DOCTORS.map(({ name, specialization, consultationFee, isAvailable }) => ({
      name,
      specialization,
      consultationFee,
      isAvailable,
    }))
  );
  console.log(`Seeded ${insertedDoctors.length} doctors (including 1 unavailable).`);

  const hashedPassword = await bcrypt.hash('doctor123', 10);

  for (const doc of SEED_DOCTORS) {
    await User.findOneAndUpdate(
      { email: doc.email },
      {
        name: doc.name,
        email: doc.email,
        password: hashedPassword,
        phone: doc.phone,
        role: 'doctor',
      },
      { upsert: true, new: true, runValidators: true }
    );
  }
  console.log('Seeded 4 doctor user accounts into users collection.');

  await mongoose.disconnect();
  console.log('Database seeding completed.');
}

seedDatabase().catch((err) => {
  console.error('Seeding failed:', err.message);
  process.exit(1);
});
