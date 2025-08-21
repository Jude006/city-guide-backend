const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
const ErrorResponse = require('../utils/errorResponse');
const path = require('path');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
   secure: true
});

// File filter for images
// In uploadMiddleware.js or wherever your multer config is
const imageFilter = (req, file, cb) => {
  const filetypes = /jpeg|jpg|png/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  
  // Accept if either extension OR mimetype matches
  if (filetypes.test(file.mimetype) || extname) {
    return cb(null, true);
  } else {
    cb(new ErrorResponse('Only image files (jpeg, jpg, png) are allowed!', 400));
  }
};

// Cloudinary storage for attractions
const attractionStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'city-guide/attractions',
    allowed_formats: ['jpg', 'jpeg', 'png'],
    transformation: [{ width: 800, height: 600, crop: 'limit' }]
  }
});

// Cloudinary storage for cities
const cityStorage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'city-guide/cities',
    allowed_formats: ['jpg', 'jpeg', 'png'],
    transformation: [{ width: 1200, height: 800, crop: 'limit' }]
  }
});

exports.uploadAttractionImages = multer({
  storage: attractionStorage,
  limits: { fileSize: 1024 * 1024 * 5 }, // 5MB limit
  fileFilter: imageFilter
});

exports.uploadCityImages = multer({
  storage: cityStorage,
  limits: { fileSize: 1024 * 1024 * 5 }, // 5MB limit
  fileFilter: imageFilter
});

// Helper function to delete images from Cloudinary
exports.deleteImageFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error('Error deleting image from Cloudinary:', err);
    throw err;
  }
};