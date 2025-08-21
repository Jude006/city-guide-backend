const express = require('express');
const router = express.Router();
const Attraction = require('../models/Attraction');
const { protect } = require('../middleware/authMiddleware');
const axios = require('axios');

// @desc    Get directions between two points
// @route   GET /api/map/directions
// @access  Private
router.get('/directions', protect, async (req, res, next) => {
  try {
    const { origin, destination } = req.query;
    
    if (!origin || !destination) {
      return next(new ErrorResponse('Please provide origin and destination', 400));
    }
    
    const response = await axios.get(`https://maps.googleapis.com/maps/api/directions/json`, {
      params: {
        origin,
        destination,
        key: process.env.GOOGLE_MAPS_API_KEY,
        mode: req.query.mode || 'walking'
      }
    });
    
    res.status(200).json({
      success: true,
      data: response.data
    });
  } catch (err) {
    next(err);
  }
});

// @desc    Get attractions within a radius
// @route   GET /api/map/nearby
// @access  Public
router.get('/nearby', async (req, res, next) => {
  try {
    const { lng, lat, radius } = req.query;
    
    if (!lng || !lat) {
      return next(new ErrorResponse('Please provide longitude and latitude', 400));
    }
    
    const attractions = await Attraction.find({
      location: {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          $maxDistance: parseInt(radius) || 5000 // Default 5km
        }
      }
    }).limit(20);
    
    res.status(200).json({
      success: true,
      count: attractions.length,
      data: attractions
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;