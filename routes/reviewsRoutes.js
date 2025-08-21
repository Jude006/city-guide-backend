const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Review = require('../models/Reviews');
const Attraction = require('../models/Attraction');
const { body, param, validationResult } = require('express-validator');

// @route   GET /api/attractions/:id/reviews
// @desc    Get all reviews for an attraction
router.get('/:id/reviews', [
  param('id', 'Invalid attraction ID').isMongoId()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const reviews = await Review.find({ attraction: req.params.id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: reviews });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   POST /api/attractions/:id/reviews
// @desc    Add a review
router.post('/:id/reviews', [
  protect,
  param('id', 'Invalid attraction ID').isMongoId(),
  body('rating', 'Rating between 1-5 is required').isInt({ min: 1, max: 5 }),
  body('comment', 'Comment must be less than 1000 characters').optional().isLength({ max: 1000 })
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const attraction = await Attraction.findById(req.params.id);
    if (!attraction) {
      return res.status(404).json({ message: 'Attraction not found' });
    }

    const existingReview = await Review.findOne({
      attraction: req.params.id,
      user: req.user.id
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You already reviewed this attraction' });
    }

    const review = new Review({
      attraction: req.params.id,
      user: req.user.id,
      rating: req.body.rating,
      comment: req.body.comment || ''
    });

    await review.save();
    
    // Push the ObjectId directly
    attraction.reviews.push(review._id);
    await attraction.updateRating();
    await attraction.save();

    const populatedReview = await Review.findById(review._id).populate('user', 'name avatar');

    res.status(201).json({ success: true, data: populatedReview });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   POST /api/attractions/:id/reviews/:reviewId/like
// @desc    Like or unlike a review
router.post('/:id/reviews/:reviewId/like', [
  protect,
  param('id', 'Invalid attraction ID').isMongoId(),
  param('reviewId', 'Invalid review ID').isMongoId()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const review = await Review.findById(req.params.reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const userId = req.user.id;
    const likeIndex = review.likes.indexOf(userId);

    if (likeIndex === -1) {
      review.likes.push(userId);
    } else {
      review.likes.splice(likeIndex, 1);
    }

    await review.save();

    const populatedReview = await Review.findById(review._id).populate('user', 'name avatar');

    res.json({ success: true, data: populatedReview });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

// @route   DELETE /api/attractions/:id/reviews/:reviewId
// @desc    Delete a review (admin only)
router.delete('/:id/reviews/:reviewId', [
  protect,
  param('id', 'Invalid attraction ID').isMongoId(),
  param('reviewId', 'Invalid review ID').isMongoId()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Unauthorized' });
    }

    const review = await Review.findById(req.params.reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    const attraction = await Attraction.findById(req.params.id);
    if (!attraction) {
      return res.status(404).json({ message: 'Attraction not found' });
    }

    attraction.reviews = attraction.reviews.filter(
      r => r.toString() !== req.params.reviewId
    );
    await attraction.updateRating();
    await attraction.save();

    await Review.deleteOne({ _id: req.params.reviewId });

    res.json({ success: true, message: 'Review deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Server Error' });
  }
});

module.exports = router;