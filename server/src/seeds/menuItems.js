const { FOOD_TYPE } = require('../utils/constants');

const dishPool = [
  { name: "Farmhouse Pizza", price: 399, type: FOOD_TYPE.VEG, cat: "Pizza", desc: "Delightful combination of onion, capsicum, tomato & grilled mushroom" },
  { name: "Peppy Paneer Pizza", price: 349, type: FOOD_TYPE.VEG, cat: "Pizza", desc: "Chunky paneer with crisp capsicum and spicy red pepper" },
  { name: "Chicken Dominator", price: 499, type: FOOD_TYPE.NON_VEG, cat: "Pizza", desc: "Loaded with double pepper barbecue chicken, peri-peri chicken, chicken tikka" },
  { name: "Margherita Pizza", price: 199, type: FOOD_TYPE.VEG, cat: "Pizza", desc: "Classic cheese pizza with a delicious tomato sauce base" },
  { name: "McVeggie Burger", price: 129, type: FOOD_TYPE.VEG, cat: "Burgers", desc: "A perfectly balanced vegetarian meal with a delicious patty" },
  { name: "McChicken Burger", price: 149, type: FOOD_TYPE.NON_VEG, cat: "Burgers", desc: "Tender and juicy chicken patty cooked to perfection" },
  { name: "Chicken Zinger Burger", price: 179, type: FOOD_TYPE.NON_VEG, cat: "Burgers", desc: "Signature chicken burger made with a crunchy chicken fillet" },
  { name: "Veg Whopper", price: 169, type: FOOD_TYPE.VEG, cat: "Burgers", desc: "Our signature Whopper with a crunchy veg patty" },
  { name: "Paneer Tikka Sandwich", price: 139, type: FOOD_TYPE.VEG, cat: "Sandwiches", desc: "Spicy paneer tikka stuffed in grilled bread" },
  { name: "Grilled Chicken Sandwich", price: 159, type: FOOD_TYPE.NON_VEG, cat: "Sandwiches", desc: "Healthy grilled chicken breast in brown bread" },
  { name: "Chilli Paneer Dry", price: 220, type: FOOD_TYPE.VEG, cat: "Starters", desc: "Spicy and tangy paneer cubes tossed with bell peppers" },
  { name: "Chicken Tikka", price: 280, type: FOOD_TYPE.NON_VEG, cat: "Starters", desc: "Boneless chicken pieces marinated and grilled in tandoor" },
  { name: "Hakka Noodles", price: 180, type: FOOD_TYPE.VEG, cat: "Chinese", desc: "Classic vegetable hakka noodles" },
  { name: "Chicken Fried Rice", price: 220, type: FOOD_TYPE.NON_VEG, cat: "Chinese", desc: "Wok tossed rice with tender chicken chunks and veggies" },
  { name: "Masala Dosa", price: 120, type: FOOD_TYPE.VEG, cat: "South Indian", desc: "Crispy crepe stuffed with spiced potato masala" },
  { name: "Idli Sambar", price: 80, type: FOOD_TYPE.VEG, cat: "South Indian", desc: "Steamed rice cakes served with lentil soup" },
  { name: "Dal Makhani", price: 240, type: FOOD_TYPE.VEG, cat: "Main Course", desc: "Black lentils simmered overnight with butter and cream" },
  { name: "Butter Chicken", price: 340, type: FOOD_TYPE.NON_VEG, cat: "Main Course", desc: "Tender chicken cooked in a rich tomato gravy" },
  { name: "Paneer Butter Masala", price: 260, type: FOOD_TYPE.VEG, cat: "Main Course", desc: "Cottage cheese simmered in a creamy tomato gravy" },
  { name: "Chicken Biryani", price: 320, type: FOOD_TYPE.NON_VEG, cat: "Main Course", desc: "Aromatic basmati rice cooked with marinated chicken" },
  { name: "Veg Biryani", price: 250, type: FOOD_TYPE.VEG, cat: "Main Course", desc: "Basmati rice layered with mixed vegetables and spices" },
  { name: "Chocolate Lava Cake", price: 120, type: FOOD_TYPE.VEG, cat: "Desserts", desc: "Warm chocolate cake with a gooey center" },
  { name: "Gulab Jamun", price: 60, type: FOOD_TYPE.VEG, cat: "Desserts", desc: "Soft milk dumplings fried and soaked in sugar syrup" },
  { name: "Cold Coffee", price: 140, type: FOOD_TYPE.VEG, cat: "Beverages", desc: "Refreshing cold coffee blended with ice cream" },
  { name: "Mango Lassi", price: 90, type: FOOD_TYPE.VEG, cat: "Beverages", desc: "Traditional yogurt-based drink flavored with mango" }
];

const genericImageUrl = "https://b.zmtcdn.com/data/dish_images/ccb7dc2ba2b054419f805da7f05704471634886169.png";

const generateMenuItems = (restaurantId, insertedCategories) => {
  const items = [];
  
  // Pick 20-30 random dishes from the pool
  const count = Math.floor(Math.random() * 11) + 20; // 20 to 30
  for (let i = 0; i < count; i++) {
    // Pick random dish
    const dish = dishPool[Math.floor(Math.random() * dishPool.length)];
    
    // Find matching category
    let category = insertedCategories.find(c => c.name === dish.cat && c.restaurantId.toString() === restaurantId.toString());
    
    // If category not found, use a fallback category or pick another random one that belongs to this restaurant
    if (!category) {
      const restCats = insertedCategories.filter(c => c.restaurantId.toString() === restaurantId.toString());
      if (restCats.length > 0) {
        category = restCats[Math.floor(Math.random() * restCats.length)];
      } else {
        continue;
      }
    }

    items.push({
      restaurantId,
      categoryId: category._id,
      name: `${dish.name} ${i}`, // Add index to ensure uniqueness if picked multiple times
      description: dish.desc,
      price: dish.price,
      foodType: dish.type,
      images: [{ url: genericImageUrl, publicId: 'dummy_food' }],
      isAvailable: true,
      rating: { avg: (Math.random() * 2 + 3).toFixed(1), count: Math.floor(Math.random() * 100) },
      tags: i % 5 === 0 ? ["bestseller"] : []
    });
  }

  return items;
};

module.exports = generateMenuItems;
