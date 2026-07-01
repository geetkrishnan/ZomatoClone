const cuisines = require('./cuisines');

const brands = [
  { name: "Domino's Pizza", desc: "Delicious pizzas & sides", logo: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600", cover: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600", cuisines: ["Pizza", "Fast Food"], minCost: 300, time: 30, rating: 4.2 },
  { name: "Pizza Hut", desc: "Make it great", logo: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?q=80&w=600", cover: "https://images.unsplash.com/photo-1590947132387-155cc02f3212?q=80&w=600", cuisines: ["Pizza", "Fast Food"], minCost: 350, time: 35, rating: 4.1 },
  { name: "Burger King", desc: "Taste is King", logo: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600", cover: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600", cuisines: ["Burger", "Fast Food"], minCost: 250, time: 25, rating: 4.3 },
  { name: "McDonald's", desc: "I'm Lovin' It", logo: "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=600", cover: "https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=600", cuisines: ["Burger", "Fast Food", "Beverages"], minCost: 200, time: 20, rating: 4.4 },
  { name: "KFC", desc: "It's finger lickin' good", logo: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?q=80&w=600", cover: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?q=80&w=600", cuisines: ["Burger", "Fast Food", "Chicken"], minCost: 350, time: 30, rating: 4.1 },
  { name: "Haldiram's", desc: "Authentic Indian Sweets & Snacks", logo: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=600", cover: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=600", cuisines: ["North Indian", "South Indian", "Desserts", "Street Food"], minCost: 250, time: 35, rating: 4.5 },
  { name: "Behrouz Biryani", desc: "The Royal Biryani", logo: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=600", cover: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=600", cuisines: ["Biryani", "North Indian", "Desserts"], minCost: 400, time: 40, rating: 4.3 },
  { name: "Bikkgane Biryani", desc: "Authentic Hyderabadi Biryani", logo: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=600", cover: "https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=600", cuisines: ["Biryani", "North Indian"], minCost: 350, time: 40, rating: 4.0 },
  { name: "La Pino'z Pizza", desc: "Giant Pizzas & more", logo: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600", cover: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600", cuisines: ["Pizza", "Italian", "Fast Food"], minCost: 300, time: 35, rating: 4.2 },
  { name: "Wow! Momo", desc: "Momo love", logo: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=600", cover: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=600", cuisines: ["Asian", "Chinese", "Fast Food"], minCost: 200, time: 25, rating: 4.1 },
  { name: "Barbeque Nation", desc: "Unlimited Grill & Buffet", logo: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600", cover: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600", cuisines: ["North Indian", "Biryani", "Desserts"], minCost: 800, time: 45, rating: 4.6 },
  { name: "Subway", desc: "Fresh Subs, Salads & Wraps", logo: "https://images.unsplash.com/photo-1509722747041-616f39b57569?q=80&w=600", cover: "https://images.unsplash.com/photo-1509722747041-616f39b57569?q=80&w=600", cuisines: ["Healthy Food", "Sandwich", "Fast Food"], minCost: 300, time: 17, rating: 3.9 },
  { name: "Bheemeshwara", desc: "A South Indian Delicacy", logo: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=600", cover: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=600", cuisines: ["South Indian", "Biryani"], minCost: 250, time: 20, rating: 4.1 },
  { name: "Bikanerwala", desc: "Indian sweets, snacks & fast food", logo: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=600", cover: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=600", cuisines: ["Mithai", "North Indian", "Fast Food"], minCost: 250, time: 25, rating: 4.3 }
];

const genericRestaurantsData = [
  {
    name: "Spice Symphony",
    image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=600",
    cuisines: ["North Indian", "Mughlai"]
  },
  {
    name: "The Golden Spoon",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=600",
    cuisines: ["Chinese", "Asian"]
  },
  {
    name: "Taste of Heaven",
    image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?q=80&w=600",
    cuisines: ["Bakery", "Desserts"]
  },
  {
    name: "Bistro 99",
    image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=600",
    cuisines: ["Italian", "Continental"]
  },
  {
    name: "Green Leaf Cafe",
    image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?q=80&w=600",
    cuisines: ["Healthy Food", "Salad"]
  },
  {
    name: "Urban Kitchen",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600",
    cuisines: ["North Indian", "Chinese"]
  },
  {
    name: "Desi Tadka",
    image: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?q=80&w=600",
    cuisines: ["North Indian", "Street Food"]
  },
  {
    name: "The Pasta House",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=600",
    cuisines: ["Italian", "Pasta"]
  },
  {
    name: "Wok & Roll",
    image: "https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=600",
    cuisines: ["Chinese", "Thai"]
  },
  {
    name: "South Indian Delight",
    image: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=600",
    cuisines: ["South Indian"]
  },
  {
    name: "Curry Leaf",
    image: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?q=80&w=600",
    cuisines: ["South Indian", "Andhra"]
  },
  {
    name: "The Bake Shop",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=600",
    cuisines: ["Bakery", "Desserts"]
  },
  {
    name: "Sweet Cravings",
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?q=80&w=600",
    cuisines: ["Desserts", "Ice Cream"]
  },
  {
    name: "Pizza Paradise",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600",
    cuisines: ["Pizza", "Fast Food"]
  },
  {
    name: "Burger Point",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=600",
    cuisines: ["Burger", "Fast Food"]
  },
  {
    name: "Healthy Bites",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600",
    cuisines: ["Healthy Food", "Salad", "Juices"]
  },
  {
    name: "The Salad Bowl",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600",
    cuisines: ["Salad", "Healthy Food"]
  },
  {
    name: "Sizzle & Spice",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600",
    cuisines: ["North Indian", "Biryani"]
  },
  {
    name: "Midnight Cafe",
    image: "https://images.unsplash.com/photo-1497515114629-f71d768fd07c?q=80&w=600",
    cuisines: ["Cafe", "Beverages", "Fast Food"]
  }
];

const generateRestaurants = () => {
  const restaurants = [];
  const baseLat = 28.6139; // Delhi lat
  const baseLng = 77.2090; // Delhi lng
  
  // Create 11 branded
  brands.forEach((b, i) => {
    restaurants.push({
      name: b.name,
      description: b.desc,
      logo: { url: b.logo, publicId: 'dummy_logo' },
      images: [{ url: b.cover, publicId: 'dummy_cover' }],
      address: {
        street: `${Math.floor(Math.random() * 100) + 1}, Main Market`,
        city: "Delhi",
        state: "Delhi",
        pincode: `11000${Math.floor(Math.random() * 9) + 1}`,
        location: {
          type: "Point",
          coordinates: [baseLng + (Math.random() * 0.1 - 0.05), baseLat + (Math.random() * 0.1 - 0.05)]
        }
      },
      businessHours: [
        { day: 'mon', open: '10:00', close: '23:00' },
        { day: 'tue', open: '10:00', close: '23:00' },
        { day: 'wed', open: '10:00', close: '23:00' },
        { day: 'thu', open: '10:00', close: '23:00' },
        { day: 'fri', open: '10:00', close: '23:00' },
        { day: 'sat', open: '10:00', close: '23:00' },
        { day: 'sun', open: '10:00', close: '23:00' }
      ],
      cuisineTypes: b.cuisines,
      rating: { avg: b.rating, count: Math.floor(Math.random() * 500) + 100 },
      minOrderAmount: b.minCost,
      avgPreparationTimeMinutes: b.time,
      deliveryRadiusKm: 10,
      isOpen: true,
      status: "approved"
    });
  });

  // Create 19 more generic to make total 30
  genericRestaurantsData.forEach((item, i) => {
    restaurants.push({
      name: item.name,
      description: "A great place for everyday meals",
      logo: { url: item.image, publicId: 'dummy_logo' },
      images: [{ url: item.image, publicId: 'dummy_cover' }],
      address: {
        street: `${Math.floor(Math.random() * 100) + 1}, Sector ${Math.floor(Math.random() * 20) + 1}`,
        city: "Delhi",
        state: "Delhi",
        pincode: `1100${Math.floor(Math.random() * 90) + 10}`,
        location: {
          type: "Point",
          coordinates: [baseLng + (Math.random() * 0.1 - 0.05), baseLat + (Math.random() * 0.1 - 0.05)]
        }
      },
      businessHours: [
        { day: 'mon', open: '09:00', close: '22:00' },
        { day: 'tue', open: '09:00', close: '22:00' },
        { day: 'wed', open: '09:00', close: '22:00' },
        { day: 'thu', open: '09:00', close: '22:00' },
        { day: 'fri', open: '09:00', close: '22:00' },
        { day: 'sat', open: '09:00', close: '22:00' },
        { day: 'sun', open: '09:00', close: '22:00' }
      ],
      cuisineTypes: item.cuisines,
      rating: { avg: Number((Math.random() * 1.5 + 3.0).toFixed(1)), count: Math.floor(Math.random() * 200) + 10 },
      minOrderAmount: Math.floor(Math.random() * 3 + 1) * 100,
      avgPreparationTimeMinutes: Math.floor(Math.random() * 20) + 20,
      deliveryRadiusKm: 5,
      isOpen: true,
      status: "approved"
    });
  });

  return restaurants;
};

module.exports = generateRestaurants;
