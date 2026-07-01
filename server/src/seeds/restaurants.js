const cuisines = require('./cuisines');

const brands = [
  { name: "Domino's Pizza", desc: "Delicious pizzas & sides", logo: "https://b.zmtcdn.com/data/pictures/chains/1/171/abcd31b911a095eaca9c859d5ceb8215_o2_featured_v2.jpg", cover: "https://b.zmtcdn.com/data/pictures/chains/1/171/abcd31b911a095eaca9c859d5ceb8215_o2_featured_v2.jpg", cuisines: ["Pizza", "Fast Food"], minCost: 300, time: 30, rating: 4.2 },
  { name: "Pizza Hut", desc: "Make it great", logo: "https://b.zmtcdn.com/data/pictures/chains/7/147/b8b70a7b4431e78eb594f83b1bb649c2_o2_featured_v2.jpg", cover: "https://b.zmtcdn.com/data/pictures/chains/7/147/b8b70a7b4431e78eb594f83b1bb649c2_o2_featured_v2.jpg", cuisines: ["Pizza", "Fast Food"], minCost: 350, time: 35, rating: 4.1 },
  { name: "Burger King", desc: "Taste is King", logo: "https://b.zmtcdn.com/data/pictures/chains/4/10574/ab68c1737e3d16e4db3a34a7eb06df31_o2_featured_v2.jpg", cover: "https://b.zmtcdn.com/data/pictures/chains/4/10574/ab68c1737e3d16e4db3a34a7eb06df31_o2_featured_v2.jpg", cuisines: ["Burger", "Fast Food"], minCost: 250, time: 25, rating: 4.3 },
  { name: "McDonald's", desc: "I'm Lovin' It", logo: "https://b.zmtcdn.com/data/pictures/chains/1/1061/a60f959c9ec5664d603a115865201ce8_o2_featured_v2.jpg", cover: "https://b.zmtcdn.com/data/pictures/chains/1/1061/a60f959c9ec5664d603a115865201ce8_o2_featured_v2.jpg", cuisines: ["Burger", "Fast Food", "Beverages"], minCost: 200, time: 20, rating: 4.4 },
  { name: "KFC", desc: "It's finger lickin' good", logo: "https://b.zmtcdn.com/data/pictures/chains/0/130/ab8a6d6fa0d13ffde31154695b2d56a2_o2_featured_v2.jpg", cover: "https://b.zmtcdn.com/data/pictures/chains/0/130/ab8a6d6fa0d13ffde31154695b2d56a2_o2_featured_v2.jpg", cuisines: ["Burger", "Fast Food", "Chicken"], minCost: 350, time: 30, rating: 4.1 },
  { name: "Haldiram's", desc: "Authentic Indian Sweets & Snacks", logo: "https://b.zmtcdn.com/data/pictures/chains/2/112/ab68c1737e3d16e4db3a34a7eb06df31_o2_featured_v2.jpg", cover: "https://b.zmtcdn.com/data/pictures/chains/2/112/ab68c1737e3d16e4db3a34a7eb06df31_o2_featured_v2.jpg", cuisines: ["North Indian", "South Indian", "Desserts", "Street Food"], minCost: 250, time: 35, rating: 4.5 },
  { name: "Behrouz Biryani", desc: "The Royal Biryani", logo: "https://b.zmtcdn.com/data/pictures/chains/5/18317515/d5236da4cfb0cc5f08ea49bc2a0c649d_o2_featured_v2.jpg", cover: "https://b.zmtcdn.com/data/pictures/chains/5/18317515/d5236da4cfb0cc5f08ea49bc2a0c649d_o2_featured_v2.jpg", cuisines: ["Biryani", "North Indian", "Desserts"], minCost: 400, time: 40, rating: 4.3 },
  { name: "Bikkgane Biryani", desc: "Authentic Hyderabadi Biryani", logo: "https://b.zmtcdn.com/data/pictures/chains/8/308968/ab68c1737e3d16e4db3a34a7eb06df31_o2_featured_v2.jpg", cover: "https://b.zmtcdn.com/data/pictures/chains/8/308968/ab68c1737e3d16e4db3a34a7eb06df31_o2_featured_v2.jpg", cuisines: ["Biryani", "North Indian"], minCost: 350, time: 40, rating: 4.0 },
  { name: "La Pino'z Pizza", desc: "Giant Pizzas & more", logo: "https://b.zmtcdn.com/data/pictures/chains/6/18418046/d8c1c480fc3c1dd30ed013b8fde51da8_o2_featured_v2.jpg", cover: "https://b.zmtcdn.com/data/pictures/chains/6/18418046/d8c1c480fc3c1dd30ed013b8fde51da8_o2_featured_v2.jpg", cuisines: ["Pizza", "Italian", "Fast Food"], minCost: 300, time: 35, rating: 4.2 },
  { name: "Wow! Momo", desc: "Momo love", logo: "https://b.zmtcdn.com/data/pictures/chains/8/208/a60f959c9ec5664d603a115865201ce8_o2_featured_v2.jpg", cover: "https://b.zmtcdn.com/data/pictures/chains/8/208/a60f959c9ec5664d603a115865201ce8_o2_featured_v2.jpg", cuisines: ["Asian", "Chinese", "Fast Food"], minCost: 200, time: 25, rating: 4.1 },
  { name: "Barbeque Nation", desc: "Unlimited Grill & Buffet", logo: "https://b.zmtcdn.com/data/pictures/chains/8/1048/ab68c1737e3d16e4db3a34a7eb06df31_o2_featured_v2.jpg", cover: "https://b.zmtcdn.com/data/pictures/chains/8/1048/ab68c1737e3d16e4db3a34a7eb06df31_o2_featured_v2.jpg", cuisines: ["North Indian", "Biryani", "Desserts"], minCost: 800, time: 45, rating: 4.6 }
];

const genericNames = [
  "Spice Symphony", "The Golden Spoon", "Taste of Heaven", "Bistro 99", "Green Leaf Cafe",
  "Urban Kitchen", "Desi Tadka", "The Pasta House", "Wok & Roll", "South Indian Delight",
  "Curry Leaf", "The Bake Shop", "Sweet Cravings", "Pizza Paradise", "Burger Point",
  "Healthy Bites", "The Salad Bowl", "Sizzle & Spice", "Midnight Cafe"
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
  for (let i = 0; i < 19; i++) {
    const randomCuisines = [cuisines[Math.floor(Math.random() * cuisines.length)], cuisines[Math.floor(Math.random() * cuisines.length)]];
    const uniqueCuisines = [...new Set(randomCuisines)];
    
    restaurants.push({
      name: genericNames[i] || `Local Cafe ${i}`,
      description: "A great place for everyday meals",
      logo: { url: "https://b.zmtcdn.com/data/pictures/chains/4/10574/ab68c1737e3d16e4db3a34a7eb06df31_o2_featured_v2.jpg", publicId: 'dummy_logo' },
      images: [{ url: "https://b.zmtcdn.com/data/pictures/chains/4/10574/ab68c1737e3d16e4db3a34a7eb06df31_o2_featured_v2.jpg", publicId: 'dummy_cover' }],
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
      cuisineTypes: uniqueCuisines,
      rating: { avg: (Math.random() * 1.5 + 3.0).toFixed(1), count: Math.floor(Math.random() * 200) + 10 },
      minOrderAmount: Math.floor(Math.random() * 3 + 1) * 100,
      avgPreparationTimeMinutes: Math.floor(Math.random() * 20) + 20,
      deliveryRadiusKm: 5,
      isOpen: true,
      status: "approved"
    });
  }

  return restaurants;
};

module.exports = generateRestaurants;
