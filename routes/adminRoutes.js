const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const User = require('../models/User');
const Attraction = require('../models/Attraction');
const City = require('../models/City');
const Review = require('../models/Reviews');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
router.get('/users', protect, authorize('admin'), async (req, res, next) => {
  try {
    const users = await User.find().select('-password');
    
    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (err) {
    next(err);
  }
});

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
router.get('/stats', protect, authorize('admin'), async (req, res, next) => {
  try {
    const [usersCount, attractionsCount, citiesCount, reviewsCount] = await Promise.all([
      User.countDocuments(),
      Attraction.countDocuments(),
      City.countDocuments(),
      Review.countDocuments()
    ]);
    
    const recentAttractions = await Attraction.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('city', 'name');
      
    const recentReviews = await Review.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'name')
      .populate('attraction', 'name');
    
    res.status(200).json({
      success: true,
      data: {
        counts: {
          users: usersCount,
          attractions: attractionsCount,
          cities: citiesCount,
          reviews: reviewsCount
        },
        recentAttractions,
        recentReviews
      }
    });
  } catch (err) {
    next(err);
  }
});

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
router.put('/users/:id/role', protect, authorize('admin'), async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: req.body.role },
      { new: true, runValidators: true }
    ).select('-password');
    
    if (!user) {
      return next(new ErrorResponse(`User not found with id of ${req.params.id}`, 404));
    }
    
    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;