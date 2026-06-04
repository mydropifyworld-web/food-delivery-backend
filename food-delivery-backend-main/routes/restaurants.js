const express = require('express');
const Restaurant = require('../models/Restaurant');

const router = express.Router();

// Get all restaurants
router.get('/', async (req, res) => {
  try {
    const restaurants = await Restaurant.find();
    res.json({
      status: "1",
      payload: restaurants
    });
  } catch (error) {
    res.json({
      status: "0",
      message: "Server error"
    });
  }
});

// Get restaurants by category
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const restaurants = await Restaurant.find({ category });
    res.json({
      status: "1",
      payload: restaurants
    });
  } catch (error) {
    res.json({
      status: "0",
      message: "Server error"
    });
  }
});

// Get popular restaurants
router.get('/popular', async (req, res) => {
  try {
    const restaurants = await Restaurant.find().sort({ rating: -1 }).limit(5);
    res.json({
      status: "1",
      payload: restaurants
    });
  } catch (error) {
    res.json({
      status: "0",
      message: "Server error"
    });
  }
});

module.exports = router;