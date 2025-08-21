const express = require("express");
const router = express.Router();
const { body, param, query, validationResult } = require("express-validator");
const Attraction = require("../models/Attraction");
const City = require("../models/City");
const User = require("../models/User");
const { protect, authorize } = require("../middleware/authMiddleware");
const {
  uploadAttractionImages,
  deleteImageFromCloudinary,
} = require("../middleware/uploadMiddleware");
const mongoose = require("mongoose");

router.get(
  "/",
  [
    query("city", "City ID must be a valid MongoDB ID").optional().isMongoId(),
    query("page", "Page must be a number").optional().isInt({ min: 1 }),
    query("limit", "Limit must be a number").optional().isInt({ min: 1 }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const skip = (page - 1) * limit;

      let query = {};

      if (req.query.city) {
        query.city = mongoose.Types.ObjectId(req.query.city);
      }

      const attractions = await Attraction.find(query)
        .skip(skip)
        .limit(limit)
        .populate("city", "name coverImage")
        .populate("reviews.user", "name")
        .sort({ createdAt: -1 });

      const total = await Attraction.countDocuments(query);

      res.json({
        success: true,
        count: attractions.length,
        data: attractions,
        meta: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// @desc    Get single attraction
// @route   GET /api/attractions/:id
// @access  Public
router.get(
  "/:id",
  [param("id", "Invalid attraction ID").isMongoId()],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const attraction = await Attraction.findById(req.params.id)
        .populate("city", "name coverImage")
        .populate("reviews.user", "name");

      if (!attraction) {
        return res.status(404).json({
          success: false,
          error: "Attraction not found",
        });
      }

      res.json({
        success: true,
        data: attraction,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({
        success: false,
        error: "Server Error",
      });
    }
  }
);

// @desc    Create new attraction
// @route   POST /api/attractions
// @access  Private/Admin
router.post(
  "/",
  [
    protect,
    authorize("admin"),
    uploadAttractionImages.array("images", 10),
    body("name", "Name is required").trim().notEmpty(),
    body("description", "Description must be between 30-2000 characters")
      .trim()
      .isLength({ min: 30, max: 2000 }),
    body("city", "City ID is required").isMongoId(),
    body("category", "Category is required").trim().notEmpty(),
    body("location", "Location coordinates are required").exists(),
    body("website", "Invalid website URL").optional().isURL(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const city = await City.findById(req.body.city);
      if (!city) {
        return res.status(404).json({
          success: false,
          error: "City not found",
        });
      }

      // Parse location data
      let location;
      try {
        location =
          typeof req.body.location === "string"
            ? JSON.parse(req.body.location)
            : req.body.location;
      } catch (err) {
        return res.status(400).json({
          success: false,
          error: "Invalid location format",
        });
      }

      // Handle file uploads
      const images =
        req.files?.map((file) => ({
          url: file.path,
          publicId: file.filename,
          caption: file.originalname,
        })) || [];

      const attraction = await Attraction.create({
        name: req.body.name,
        description: req.body.description,
        category: req.body.category,
        city: req.body.city,
        location: {
          type: "Point",
          coordinates: location.coordinates,
        },
        website: req.body.website,
        images: images,
        addedBy: req.user.id,
      });

      // Notify all users about the new attraction
      await User.updateMany(
        {},
        {
          $push: {
            notifications: {
              type: 'update',
              message: `New attraction added: ${req.body.name}`,
              data: { attractionId: attraction._id },
              read: false,
              createdAt: Date.now(),
            },
          },
        }
      );

      return res.status(201).json({
        success: true,
        data: attraction,
      });
    } catch (err) {
      next(err);
    }
  }
);

// @desc    Update attraction
// @route   PUT /api/attractions/:id
// @access  Private/Admin
router.put(
  "/:id",
  [
    protect,
    authorize("admin"),
    uploadAttractionImages.array("images", 10),
    param("id", "Invalid attraction ID").isMongoId(),
    body("name", "Name is required").optional().trim().notEmpty(),
    body("description", "Description must be between 30-2000 characters")
      .optional()
      .trim()
      .isLength({ min: 30, max: 2000 }),
    body("category", "Invalid category")
      .optional()
      .isIn(["restaurant", "hotel", "landmark", "event", "museum", "park"]),
    body("website", "Invalid website URL").optional().isURL(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      let attraction = await Attraction.findById(req.params.id);
      if (!attraction) {
        return res.status(404).json({
          success: false,
          error: "Attraction not found",
        });
      }

      // Handle new images safely
      if (req.files?.length > 0) {
        const newImages = req.files.map((file) => ({
          url: file.path,
          publicId: file.filename,
          caption: file.originalname,
        }));
        req.body.images = [...attraction.images, ...newImages];
      }

      let location = attraction.location; // Default to existing
      if (req.body.location) {
        try {
          location =
            typeof req.body.location === "string"
              ? JSON.parse(req.body.location)
              : req.body.location;
        } catch (err) {
          return res
            .status(400)
            .json({ success: false, error: "Invalid location format" });
        }
        req.body.location = location;
      }

      // Handle image deletions if provided
      if (req.body.deleteImages && Array.isArray(req.body.deleteImages)) {
        for (const imageId of req.body.deleteImages) {
          const image = attraction.images.id(imageId);
          if (image) {
            await deleteImageFromCloudinary(image.publicId);
            attraction.images = attraction.images.filter(
              (img) => img._id.toString() !== imageId
            );
          }
        }
      }

      const updatedAttraction = await Attraction.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );

      return res.json({
        success: true,
        data: updatedAttraction,
      });
    } catch (err) {
      return next(err);
    }
  }
);

// @desc    Add review to attraction
// @route   POST /api/attractions/:id/reviews
// @access  Private
router.post(
  "/:id/reviews",
  [
    protect,
    param("id", "Invalid attraction ID").isMongoId(),
    body("comment", "Comment is required")
      .trim()
      .notEmpty()
      .isLength({ max: 1000 }),
    body("rating", "Rating must be between 1 and 5").isInt({ min: 1, max: 5 }),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const attraction = await Attraction.findById(req.params.id);
      if (!attraction) {
        return res.status(404).json({
          success: false,
          error: "Attraction not found",
        });
      }

      const review = {
        user: req.user.id,
        comment: req.body.comment,
        rating: req.body.rating,
        createdAt: Date.now(),
      };

      attraction.reviews.push(review);
      await attraction.save();

      res.status(201).json({
        success: true,
        data: review,
      });
    } catch (err) {
      next(err);
    }
  }
);

// @desc    Like a review
// @route   PUT /api/attractions/:id/reviews/:reviewId/like
// @access  Private
router.put(
  "/:id/reviews/:reviewId/like",
  [
    protect,
    param("id", "Invalid attraction ID").isMongoId(),
    param("reviewId", "Invalid review ID").isMongoId(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const attraction = await Attraction.findById(req.params.id);
      if (!attraction) {
        return res.status(404).json({
          success: false,
          error: "Attraction not found",
        });
      }

      const review = attraction.reviews.id(req.params.reviewId);
      if (!review) {
        return res.status(404).json({
          success: false,
          error: "Review not found",
        });
      }

      if (review.likes.includes(req.user.id)) {
        review.likes = review.likes.filter(
          (userId) => userId.toString() !== req.user.id.toString()
        );
      } else {
        review.likes.push(req.user.id);
      }

      await attraction.save();

      res.json({
        success: true,
        data: review,
      });
    } catch (err) {
      next(err);
    }
  }
);

// @desc    Delete review
// @route   DELETE /api/attractions/:id/reviews/:reviewId
// @access  Private/Admin
router.delete(
  "/:id/reviews/:reviewId",
  [
    protect,
    authorize("admin"),
    param("id", "Invalid attraction ID").isMongoId(),
    param("reviewId", "Invalid review ID").isMongoId(),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const attraction = await Attraction.findById(req.params.id);
      if (!attraction) {
        return res.status(404).json({
          success: false,
          error: "Attraction not found",
        });
      }

      const review = attraction.reviews.id(req.params.reviewId);
      if (!review) {
        return res.status(404).json({
          success: false,
          error: "Review not found",
        });
      }

      attraction.reviews = attraction.reviews.filter(
        (r) => r._id.toString() !== req.params.reviewId
      );
      await attraction.save();

      res.json({
        success: true,
        data: {},
      });
    } catch (err) {
      next(err);
    }
  }
);

// @desc    Upload additional images for attraction
// @route   PUT /api/attractions/:id/images
// @access  Private/Admin
router.put(
  "/:id/images",
  [
    protect,
    authorize("admin"),
    uploadAttractionImages.array("images", 10),
    param("id", "Invalid attraction ID").isMongoId(),
  ],
  async (req, res, next) => {
    try {
      const attraction = await Attraction.findById(req.params.id);

      if (!attraction) {
        return res.status(404).json({
          success: false,
          error: "Attraction not found",
        });
      }

      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          error: "Please upload at least one image",
        });
      }

      const newImages = req.files.map((file) => ({
        url: file.path,
        publicId: file.filename,
        caption: file.originalname,
      }));

      attraction.images = [...attraction.images, ...newImages];
      await attraction.save();

      res.json({
        success: true,
        data: attraction.images,
      });
    } catch (err) {
      next(err);
    }
  }
);

// @desc    Delete attraction image
// @route   DELETE /api/attractions/:id/images/:imageId
// @access  Private/Admin
router.delete(
  "/:id/images/:imageId",
  [
    protect,
    authorize("admin"),
    param("id", "Invalid attraction ID").isMongoId(),
    param("imageId", "Invalid image ID").isMongoId(),
  ],
  async (req, res, next) => {
    try {
      const attraction = await Attraction.findById(req.params.id);

      if (!attraction) {
        return res.status(404).json({
          success: false,
          error: "Attraction not found",
        });
      }

      // Find the image to delete
      const image = attraction.images.find(
        (img) => img._id.toString() === req.params.imageId
      );

      if (!image) {
        return res.status(404).json({
          success: false,
          error: "Image not found",
        });
      }

      // Delete from Cloudinary
      await deleteImageFromCloudinary(image.publicId);

      // Remove from array
      attraction.images = attraction.images.filter(
        (img) => img._id.toString() !== req.params.imageId
      );

      await attraction.save();

      res.json({
        success: true,
        data: attraction.images,
      });
    } catch (err) {
      next(err);
    }
  }
);

// @desc    Delete attraction
// @route   DELETE /api/attractions/:id
// @access  Private/Admin
router.delete(
  "/:id",
  [
    protect,
    authorize("admin"),
    param("id", "Invalid attraction ID").isMongoId(),
  ],
  async (req, res, next) => {
    try {
      const attraction = await Attraction.findById(req.params.id);

      if (!attraction) {
        return res.status(404).json({
          success: false,
          error: "Attraction not found",
        });
      }

      // Delete all associated images from Cloudinary
      for (const image of attraction.images) {
        try {
          await deleteImageFromCloudinary(image.publicId);
        } catch (err) {
          console.error(`Failed to delete image ${image.publicId}:`, err);
          // Continue with deletion even if one image fails
        }
      }

      await attraction.deleteOne();

      res.json({
        success: true,
        data: {},
      });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;