require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const products = require('./data/products');

const importData = async () => {
  try {
    await connectDB();
    await Order.deleteMany();
    await Product.deleteMany();
    await User.deleteMany();

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@shopsphere.dev',
      password: 'admin123',
      isAdmin: true,
    });
    await User.create({
      name: 'Demo Customer',
      email: 'demo@shopsphere.dev',
      password: 'demo1234',
    });

    const sampleProducts = products.map((p) => ({ ...p, user: admin._id }));
    await Product.insertMany(sampleProducts);

    console.log('Data imported: 2 users, ' + sampleProducts.length + ' products');
    console.log('Admin login:  admin@shopsphere.dev / admin123');
    console.log('Demo login:   demo@shopsphere.dev / demo1234');
    process.exit(0);
  } catch (err) {
    console.error('Seeder failed:', err.message);
    process.exit(1);
  }
};

importData();
