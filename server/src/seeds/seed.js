require('dotenv').config();
const mongoose = require('mongoose');

const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const MenuCategory = require('../models/MenuCategory');
const MenuItem = require('../models/MenuItem');
const Coupon = require('../models/Coupon');

const generateRestaurants = require('./restaurants');
const categoriesData = require('./categories');
const generateMenuItems = require('./menuItems');
const offersData = require('./offers');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
  } catch (error) {
    console.error('MongoDB connection failed', error);
    process.exit(1);
  }
};

const seedDB = async () => {
  try {
    await connectDB();

    // Clear previous data
    await Restaurant.deleteMany({});
    await MenuCategory.deleteMany({});
    await MenuItem.deleteMany({});
    await Coupon.deleteMany({});

    // Create a dummy owner for all restaurants
    let owner = await User.findOne({ email: 'owner@seed.com' });
    if (!owner) {
      owner = await User.create({
        name: 'Seed Owner',
        email: 'owner@seed.com',
        phone: '9999999999',
        password: 'password123',
        role: 'restaurant',
        isEmailVerified: true,
        isPhoneVerified: true
      });
    }

    // 1. Restaurants
    const restaurantsRaw = generateRestaurants();
    const restaurantsToInsert = restaurantsRaw.map(r => ({
      ...r,
      ownerId: owner._id
    }));
    const insertedRestaurants = await Restaurant.insertMany(restaurantsToInsert);
    console.log('✓ Restaurants created');

    // 2. Categories
    const categoriesToInsert = [];
    insertedRestaurants.forEach(restaurant => {
      categoriesData.forEach((catName, index) => {
        categoriesToInsert.push({
          restaurantId: restaurant._id,
          name: catName,
          displayOrder: index
        });
      });
    });
    const insertedCategories = await MenuCategory.insertMany(categoriesToInsert);
    console.log('✓ Categories created');

    // 3. Menu Items
    const menuItemsToInsert = [];
    insertedRestaurants.forEach(restaurant => {
      const items = generateMenuItems(restaurant._id, insertedCategories);
      menuItemsToInsert.push(...items);
    });
    await MenuItem.insertMany(menuItemsToInsert);
    console.log('✓ Menu items created');

    // 4. Offers (Coupons)
    // We will attach the offers platform-wide (restaurantId: null) or pick one. The script keeps them platform-wide.
    const offersToInsert = offersData.map(offer => ({
      ...offer,
      createdBy: owner._id,
      validTill: new Date(new Date().setFullYear(new Date().getFullYear() + 1))
    }));
    await Coupon.insertMany(offersToInsert);
    console.log('✓ Offers created');

    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
