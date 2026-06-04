const User = require('../models/User');
const Restaurant = require('../models/Restaurant');

module.exports = async function initializeSampleData() {
  try {
    // Check if data already exists
    const userCount = await User.countDocuments();
    const restaurantCount = await Restaurant.countDocuments();

    if (userCount === 0) {
      // Create sample user
      await User.create({
        name: "John Doe",
        email: "john@example.com",
        mobile: "1234567890",
        address: "123 Main Street, City, Country",
        password: "123456"
      });
      console.log('Sample user created');
    }

    if (restaurantCount === 0) {
      // Create sample restaurants
      const sampleRestaurants = [
        {
          name: "Minute by tuk tuk",
          image: "assets/img/res_1.png",
          rate: 4.9,
          rating: 124,
          type: "Cafa",
          food_type: "Western Food",
          category: "Popular"
        },
        {
          name: "Café de Noir",
          image: "assets/img/res_2.png",
          rate: 4.9,
          rating: 124,
          type: "Cafa",
          food_type: "Western Food",
          category: "Popular"
        },
        {
          name: "Bakes by Tella",
          image: "assets/img/res_3.png",
          rate: 4.9,
          rating: 124,
          type: "Cafa",
          food_type: "Western Food",
          category: "Popular"
        },
        {
          name: "Minute by tuk tuk",
          image: "assets/img/m_res_1.png",
          rate: 4.9,
          rating: 124,
          type: "Cafa",
          food_type: "Western Food",
          category: "Most Popular"
        },
        {
          name: "Café de Noir",
          image: "assets/img/m_res_2.png",
          rate: 4.9,
          rating: 124,
          type: "Cafa",
          food_type: "Western Food",
          category: "Most Popular"
        }
      ];

      await Restaurant.insertMany(sampleRestaurants);
      console.log('Sample restaurants created');
    }
  } catch (error) {
    console.error('Error initializing sample data:', error);
  }
};