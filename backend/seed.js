require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');

const hubs = [
  {
    name: 'Mumbai Central Hub',
    city: 'Mumbai',
    pincode: '400001',
    isOperational: true,
  },
  {
    name: 'Delhi North Hub',
    city: 'New Delhi',
    pincode: '110001',
    isOperational: true,
  },
  {
    name: 'Bengaluru South Hub',
    city: 'Bengaluru',
    pincode: '560001',
    isOperational: true,
  },
  {
    name: 'Chennai Port Hub',
    city: 'Chennai',
    pincode: '600001',
    isOperational: false,
  },
];

const seedHubs = async () => {
  try {
    await connectDB();
    await Hub.deleteMany({});
    const inserted = await Hub.insertMany(hubs);
    console.log(`Seeded ${inserted.length} hubs successfully`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seedHubs();
