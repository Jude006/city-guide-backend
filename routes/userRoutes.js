// const express = require("express");
// const router = express.Router();
// const { protect } = require("../middleware/authMiddleware");
// const User = require("../models/User");
// const ErrorResponse = require("../utils/errorResponse");
// const cloudinary = require("cloudinary").v2;
// const multer = require("multer");
// const path = require("path");

// // Configure Cloudinary
// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// const upload = multer({
//   storage: multer.memoryStorage(),
//   limits: { fileSize: 1024 * 1024 * 5 }, // 5MB limit
//   fileFilter: (req, file, cb) => {
//     if (file.mimetype.startsWith("image/")) {
//       cb(null, true);
//     } else {
//       cb(new Error("Please upload an image file"), false);
//     }
//   },
// });

// router.get("/me", protect, async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id)
//       .select("-password")
//       .populate("favorites", "name images category");

//     // Return user data with full avatar URL if exists
//     const userData = user.toObject();
//     if (userData.avatar) {
//       userData.avatarUrl = cloudinary.url(userData.avatar);
//     }

//     res.status(200).json({
//       success: true,
//       data: userData,
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// router.put('/me', protect, async (req, res, next) => {
//   try {
//     console.log('Authenticated User:', req.user); // Debug
//     console.log('Request Body:', req.body); // Debug

//     const { name, email } = req.body;

//     const updatedUser = await User.findByIdAndUpdate(
//       req.user.id,
//       { name, email },
//       { new: true, runValidators: true }
//     ).select('-password');

//     // Generate new token to ensure freshness
//     const token = updatedUser.getSignedJwtToken();

//     res.status(200).json({
//       success: true,
//       token, // Send new token
//       data: updatedUser
//     });
//   } catch (err) {
//     console.error('Profile Update Error:', err);
//     next(err);
//   }
// });

// // router.put(
// //   "/me/avatar",
// //   protect,
// //   upload.single("avatar"),
// //   async (req, res, next) => { 
// //     try {
// //       if (!req.file) {
// //         return next(new ErrorResponse("No file uploaded", 400));
// //       }

// //       // Check if file exists and has buffer
// //       if (!req.file.buffer) {
// //         return next(new ErrorResponse("Invalid file data", 400));
// //       }

// //       // Upload to Cloudinary
// //       const result = await new Promise((resolve, reject) => {
// //         const uploadStream = cloudinary.uploader.upload_stream(
// //           {
// //             folder: "user-avatars",
// //             public_id: `user-${req.user.id}`,
// //             overwrite: true,
// //             transformation: { width: 500, height: 500, crop: "limit" },
// //           },
// //           (error, result) => {
// //             if (error) {
// //               console.error("Cloudinary upload error:", error);
// //               reject(new ErrorResponse("Failed to upload image", 500));
// //             } else {
// //               resolve(result);
// //             }
// //           }
// //         );

// //         uploadStream.end(req.file.buffer);
// //       });

// //       // Update user in database
// //       const user = await User.findByIdAndUpdate(
// //         req.user.id,
// //         {
// //           avatar: result.public_id,
// //           avatarUrl: result.secure_url, // Make sure this is included
// //         },
// //         { new: true }
// //       ).select("-password");

// //       res.status(200).json({
// //         success: true,
// //         data: {
// //           _id: user._id,
// //           name: user.name,
// //           avatar: result.public_id,
// //           avatarUrl: result.secure_url,
// //         },
// //       });
// //     } catch (err) {
// //       console.error("Avatar upload error:", err);
// //       next(err);
// //     }
// //   }
// // );


// router.put('/me/avatar', protect, upload.single('avatar'), async (req, res, next) => {
//   try {
//     if (!req.file) {
//       return next(new ErrorResponse('No file uploaded', 400));
//     }

//     const result = await new Promise((resolve, reject) => {
//       const uploadStream = cloudinary.uploader.upload_stream(
//         {
//           folder: 'user-avatars',
//           public_id: `user-${req.user.id}`,
//           overwrite: true,
//           transformation: { width: 500, height: 500, crop: 'limit' }
//         },
//         (error, result) => {
//           if (error) {
//             console.error('Cloudinary upload error:', error);
//             reject(new ErrorResponse('Failed to upload image', 500));
//           } else {
//             resolve(result);
//           }
//         }
//       );
//       uploadStream.end(req.file.buffer);
//     });

//     const user = await User.findByIdAndUpdate(
//       req.user.id,
//       { 
//         avatar: result.public_id,
//         avatarUrl: result.secure_url
//       },
//       { new: true }
//     ).select('-password');

//     // Generate new token
//     const token = user.getSignedJwtToken();

//     res.status(200).json({
//       success: true,
//       token,
//       data: {
//         _id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//         avatarUrl: result.secure_url,
//         createdAt: user.createdAt
//       }
//     });
//   } catch (err) {
//     console.error('Avatar upload error:', err);
//     next(err);
//   }
// });

// router.post("/favorites/:attractionId", protect, async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id);

//     if (user.favorites.includes(req.params.attractionId)) {
//       return next(new ErrorResponse("Attraction already in favorites", 400));
//     }

//     user.favorites.push(req.params.attractionId);
//     await user.save();

//     res.status(200).json({
//       success: true,
//       data: user.favorites,
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// // @desc    Remove attraction from favorites
// // @route   DELETE /api/users/favorites/:attractionId
// // @access  Private
// router.delete("/favorites/:attractionId", protect, async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id);

//     if (!user.favorites.includes(req.params.attractionId)) {
//       return next(new ErrorResponse("Attraction not in favorites", 400));
//     }

//     user.favorites = user.favorites.filter(
//       (fav) => fav.toString() !== req.params.attractionId
//     );

//     await user.save();

//     res.status(200).json({
//       success: true,
//       data: user.favorites,
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// // @desc    Get user notifications
// // @route   GET /api/users/notifications
// // @access  Private
// router.get("/notifications", protect, async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id).select("notifications");

//     res.status(200).json({
//       success: true,
//       data: user.notifications,
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// // @desc    Mark notifications as read
// // @route   PUT /api/users/notifications/mark-read
// // @access  Private
// router.put("/notifications/mark-read", protect, async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id);

//     user.notifications.forEach((notification) => {
//       notification.read = true;
//     });

//     await user.save();

//     res.status(200).json({
//       success: true,
//       data: user.notifications,
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// module.exports = router;
// const express = require("express");
// const router = express.Router();
// const { protect } = require("../middleware/authMiddleware");
// const User = require("../models/User");
// const ErrorResponse = require("../utils/errorResponse");
// const cloudinary = require("cloudinary").v2;
// const multer = require("multer");

// // Configure Cloudinary
// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });
 
// const upload = multer({
//   storage: multer.memoryStorage(),
//   limits: { fileSize: 1024 * 1024 * 5 }, // 5MB limit
//   fileFilter: (req, file, cb) => {
//     if (file.mimetype.startsWith("image/")) {
//       cb(null, true);
//     } else {
//       cb(new Error("Please upload an image file"), false);
//     }
//   },
// });

// router.get("/me", protect, async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id)
//       .select("-password")
//       .populate("favorites", "name images category");

//     // Return user data with full avatar URL if exists
//     const userData = user.toObject();
//     if (userData.avatar) {
//       userData.avatarUrl = cloudinary.url(userData.avatar);
//     }

//     res.status(200).json({
//       success: true,
//       data: userData,
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// router.put('/me', protect, async (req, res, next) => {
//   try {
//     console.log('Authenticated User:', req.user); // Debug
//     console.log('Request Body:', req.body); // Debug

//     const { name, email } = req.body;

//     const updatedUser = await User.findByIdAndUpdate(
//       req.user.id,
//       { name, email },
//       { new: true, runValidators: true }
//     ).select('-password');

//     // Generate new token to ensure freshness
//     const token = updatedUser.getSignedJwtToken();

//     res.status(200).json({
//       success: true,
//       token, // Send new token
//       data: updatedUser
//     });
//   } catch (err) {
//     console.error('Profile Update Error:', err);
//     next(err);
//   }
// });

// router.put('/me/avatar', protect, upload.single('avatar'), async (req, res, next) => {
//   try {
//     if (!req.file) {
//       return next(new ErrorResponse('No file uploaded', 400));
//     }

//     const result = await new Promise((resolve, reject) => {
//       const uploadStream = cloudinary.uploader.upload_stream(
//         {
//           folder: 'user-avatars',
//           public_id: `user-${req.user.id}`,
//           overwrite: true,
//           transformation: { width: 500, height: 500, crop: 'limit' }
//         },
//         (error, result) => {
//           if (error) {
//             console.error('Cloudinary upload error:', error);
//             reject(new ErrorResponse('Failed to upload image', 500));
//           } else {
//             resolve(result);
//           }
//         }
//       );
//       uploadStream.end(req.file.buffer);
//     });

//     const user = await User.findByIdAndUpdate(
//       req.user.id,
//       { 
//         avatar: result.public_id,
//         avatarUrl: result.secure_url
//       },
//       { new: true }
//     ).select('-password');

//     // Generate new token
//     const token = user.getSignedJwtToken();

//     res.status(200).json({
//       success: true,
//       token,
//       data: {
//         _id: user._id,
//         name: user.name,
//         email: user.email,
//         role: user.role,
//         avatarUrl: result.secure_url,
//         createdAt: user.createdAt
//       }
//     });
//   } catch (err) {
//     console.error('Avatar upload error:', err);
//     next(err);
//   }
// });

// router.post("/favorites/:attractionId", protect, async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id);

//     if (user.favorites.includes(req.params.attractionId)) {
//       return next(new ErrorResponse("Attraction already in favorites", 400));
//     }

//     user.favorites.push(req.params.attractionId);
//     await user.save();

//     res.status(200).json({
//       success: true,
//       data: user.favorites,
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// // @desc    Remove attraction from favorites
// // @route   DELETE /api/users/favorites/:attractionId
// // @access  Private
// router.delete("/favorites/:attractionId", protect, async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id);

//     if (!user.favorites.includes(req.params.attractionId)) {
//       return next(new ErrorResponse("Attraction not in favorites", 400));
//     }

//     user.favorites = user.favorites.filter(
//       (fav) => fav.toString() !== req.params.attractionId
//     );

//     await user.save();

//     res.status(200).json({
//       success: true,
//       data: user.favorites,
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// // @desc    Get user notifications
// // @route   GET /api/users/notifications
// // @access  Private
// router.get("/notifications", protect, async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id).select("notifications");

//     res.status(200).json({
//       success: true,
//       data: user.notifications,
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// // @desc    Mark notifications as read
// // @route   PUT /api/users/notifications/mark-read
// // @access  Private
// router.put("/notifications/mark-read", protect, async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id);

//     user.notifications.forEach((notification) => {
//       notification.read = true;
//     });

//     await user.save();

//     res.status(200).json({
//       success: true,
//       data: user.notifications,
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// // @desc    Delete a notification
// // @route   DELETE /api/users/notifications/:notificationId
// // @access  Private
// router.delete("/notifications/:notificationId", protect, async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id);

//     user.notifications = user.notifications.filter(
//       (notification) => notification._id.toString() !== req.params.notificationId
//     );

//     await user.save();

//     res.status(200).json({
//       success: true,
//       data: user.notifications,
//     });
//   } catch (err) {
//     next(err);
//   }
// });

// module.exports = router;


const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");
const cloudinary = require("cloudinary").v2;
const multer = require("multer");

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024 * 5 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Please upload an image file"), false);
    }
  },
});

// @desc    Get current user profile
// @route   GET /api/users/me
// @access  Private
router.get("/me", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
      .select("-password")
      .populate("favorites", "name images category");

    const userData = user.toObject();
    if (userData.avatar) {
      userData.avatarUrl = cloudinary.url(userData.avatar);
    }

    res.status(200).json({
      success: true,
      data: userData,
    });
  } catch (err) {
    next(err);
  }
});

// @desc    Update user profile
// @route   PUT /api/users/me
// @access  Private
router.put('/me', protect, async (req, res, next) => {
  try {
    const { name, email } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { name, email },
      { new: true, runValidators: true }
    ).select('-password');

    const token = updatedUser.getSignedJwtToken();

    res.status(200).json({
      success: true,
      token,
      data: updatedUser
    });
  } catch (err) {
    console.error('Profile Update Error:', err);
    next(err);
  }
});

// @desc    Update user avatar
// @route   PUT /api/users/me/avatar
// @access  Private
router.put('/me/avatar', protect, upload.single('avatar'), async (req, res, next) => {
  try {
    if (!req.file) {
      return next(new ErrorResponse('No file uploaded', 400));
    }

    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'user-avatars',
          public_id: `user-${req.user.id}`,
          overwrite: true,
          transformation: { width: 500, height: 500, crop: 'limit' }
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload error:', error);
            reject(new ErrorResponse('Failed to upload image', 500));
          } else {
            resolve(result);
          }
        }
      );
      uploadStream.end(req.file.buffer);
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { 
        avatar: result.public_id,
        avatarUrl: result.secure_url
      },
      { new: true }
    ).select('-password');

    const token = user.getSignedJwtToken();

    res.status(200).json({
      success: true,
      token,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: result.secure_url,
        createdAt: user.createdAt
      }
    });
  } catch (err) {
    console.error('Avatar upload error:', err);
    next(err);
  }
});

// @desc    Add attraction to favorites
// @route   POST /api/users/favorites/:attractionId
// @access  Private
router.post("/favorites/:attractionId", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (user.favorites.includes(req.params.attractionId)) {
      return next(new ErrorResponse("Attraction already in favorites", 400));
    }

    user.favorites.push(req.params.attractionId);
    await user.save();

    res.status(200).json({
      success: true,
      data: user.favorites,
    });
  } catch (err) {
    next(err);
  }
});

// @desc    Remove attraction from favorites
// @route   DELETE /api/users/favorites/:attractionId
// @access  Private
router.delete("/favorites/:attractionId", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user.favorites.includes(req.params.attractionId)) {
      return next(new ErrorResponse("Attraction not in favorites", 400));
    }

    user.favorites = user.favorites.filter(
      (fav) => fav.toString() !== req.params.attractionId
    );

    await user.save();

    res.status(200).json({
      success: true,
      data: user.favorites,
    });
  } catch (err) {
    next(err);
  }
});

// @desc    Get user notifications
// @route   GET /api/users/notifications
// @access  Private
router.get("/notifications", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select("notifications");

    res.status(200).json({
      success: true,
      data: user.notifications,
    });
  } catch (err) {
    next(err);
  }
});

// @desc    Mark notifications as read
// @route   PUT /api/users/notifications/mark-read
// @access  Private
router.put("/notifications/mark-read", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    user.notifications.forEach((notification) => {
      notification.read = true;
    });

    await user.save();

    res.status(200).json({
      success: true,
      data: user.notifications,
    });
  } catch (err) {
    next(err);
  }
});

// @desc    Delete a notification
// @route   DELETE /api/users/notifications/:notificationId
// @access  Private
router.delete("/notifications/:notificationId", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    user.notifications = user.notifications.filter(
      (notification) => notification._id.toString() !== req.params.notificationId
    );

    await user.save();

    res.status(200).json({
      success: true,
      data: user.notifications,
    });
  } catch (err) {
    next(err);
  }
});

// @desc    Delete a user (Admin only)
// @route   DELETE /api/users/:id
// @access  Private/Admin
router.delete("/:id", protect, async (req, res, next) => {
  try {
    // Check if user is admin
    const requestingUser = await User.findById(req.user.id);
    if (requestingUser.role !== 'admin') {
      return next(new ErrorResponse('Not authorized to delete users', 403));
    }

    // Prevent self-deletion
    if (req.user.id === req.params.id) {
      return next(new ErrorResponse('Cannot delete your own account', 403));
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return next(new ErrorResponse('User not found', 404));
    }

    // Delete user avatar from Cloudinary if exists
    if (user.avatar) {
      await cloudinary.uploader.destroy(user.avatar);
    }

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    console.error('Delete user error:', err);
    next(err);
  }
});

module.exports = router;