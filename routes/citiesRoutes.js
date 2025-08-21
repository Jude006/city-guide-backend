const express = require('express');
const City = require('../models/City');
const router = express.Router();
const { check, param, validationResult } = require('express-validator'); // Added param import
const { protect, authorize } = require('../middleware/authMiddleware');
const { uploadCityImages } = require('../middleware/uploadMiddleware');
const mongoose = require('mongoose')

// @desc    Create new city
// @route   POST /api/cities
// @access  Private/Admin
router.post(
  '/',
  uploadCityImages.single('coverImage'),
  protect,
  authorize('admin'),
  [
    check('name', 'Name is required').not().isEmpty(),
    check('description', 'Description must be between 50 and 2000 characters')
      .isLength({ min: 50, max: 2000 }),
    check('location', 'Location coordinates are required').exists()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // Parse location data
      let location;
      if (req.body.location) {
        location = typeof req.body.location === 'string' 
          ? JSON.parse(req.body.location)
          : req.body.location;
      } else {
        location = {
          type: 'Point',
          coordinates: [0, 0] // Default coordinates
        };
      }

      // Create city data
      const cityData = {
        name: req.body.name,
        description: req.body.description,
        coverImage: req.file ? req.file.path : '',
        location: location,
        addedBy: req.user.id
      };

      const city = new City(cityData);
      await city.save();

      res.status(201).json({
        success: true,
        data: city
      });
    } catch (err) {
      console.error('Error adding city:', err);
      res.status(500).json({ 
        error: 'Failed to create city',
        details: err.message 
      });
    }
  }
);

// @desc    Get all cities
// @route   GET /api/cities
// @access  Public
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const cities = await City.find()
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await City.countDocuments();

    res.json({
      data: cities,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @desc    Get single city with attractions
// @route   GET /api/cities/:id
// @access  Public
router.get('/:id', [
  param("id", "Invalid city ID").isMongoId()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const city = await City.findById(req.params.id)
      .populate({
        path: 'attractions',
        select: 'name description images category location',
        options: { sort: { createdAt: -1 } }
      });

    if (!city) {
      return res.status(404).json({ 
        success: false,
        error: 'City not found' 
      });
    }

    res.json({
      success: true,
      data: city
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ 
      success: false,
      error: 'Server Error' 
    });
  }
});

// @desc    Update city
// @route   PUT /api/cities/:id
// @access  Private/Admin
router.put(
  '/:id',
  uploadCityImages.single('coverImage'),
  protect,
  authorize('admin'),
  [
    param("id", "Invalid city ID").isMongoId(),
    check('name', 'Name is required').optional().not().isEmpty(),
    check('description', 'Description must be between 50 and 2000 characters')
      .optional()
      .isLength({ min: 50, max: 2000 })
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      
      // Validate city exists
      const existingCity = await City.findById(id);
      if (!existingCity) {
        return res.status(404).json({ msg: 'City not found' });
      }

      // Parse location data
      let location;
      if (req.body.location) {
        location = typeof req.body.location === 'string' 
          ? JSON.parse(req.body.location)
          : req.body.location;
      } else {
        location = existingCity.location;
      }

      // Prepare update data
      const updateData = {
        name: req.body.name || existingCity.name,
        description: req.body.description || existingCity.description,
        location: location,
        updatedAt: Date.now()
      };

      // Handle image upload if new image was provided
      if (req.file) {
        // Delete old image if it exists
        if (existingCity.coverImage) {
          await deleteImageFromCloudinary(existingCity.coverImage);
        }
        updateData.coverImage = req.file.path;
      }

      const updatedCity = await City.findByIdAndUpdate(
        id,
        updateData,
        { new: true, runValidators: true }
      );

      res.json({
        success: true,
        data: updatedCity
      });
    } catch (err) {
      console.error('Update error:', err);
      res.status(500).json({
        success: false,
        error: err.message || 'Server Error'
      });
    }
  }
);

// @desc    Delete city
// @route   DELETE /api/cities/:id
// @access  Private/Admin
router.delete('/:id', [
  protect,
  authorize('admin'),
  param("id", "Invalid city ID").isMongoId()
], async (req, res) => {
  try {
    const city = await City.findByIdAndDelete(req.params.id);
    if (!city) {
      return res.status(404).json({ msg: 'City not found' });
    }
    res.json({ msg: 'City removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;