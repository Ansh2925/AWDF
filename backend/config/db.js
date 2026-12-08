const mongoose = require('mongoose');

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }
  await mongoose.connect(uri, { dbName: 'medislot' });
  console.log('MongoDB connected successfully (database: medislot)');
}

module.exports = connectDB;
