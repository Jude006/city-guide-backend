// // const ErrorResponse = require('../utils/errorResponse');
// // const User = require('../models/User');
// // const sendEmail = require('../config/email');
// // const crypto = require('crypto');


// // exports.register = async (req, res, next) => {
// //   try {
// //     const { name, email, password, role } = req.body;

// //     // Create user
// //     const user = await User.create({
// //       name,
// //       email,
// //       password,
// //       role
// //     });
// //  const token = user.getSignedJwtToken()

// //     res.status(201).json({
// //       success: true,
// //       token,
// //       role: user.role,
// //       id: user._id
// //     });
// //   } catch (err) {
// //     next(err);
// //   }
// // };

// // exports.login = async (req, res, next) => {
// //   try {
// //     const { email, password } = req.body;
    
// //     console.log('Login attempt for:', email); 
    
// //     if (!email || !password) {
// //       return next(new ErrorResponse('Please provide an email and password', 400));
// //     }

// //     const user = await User.findOne({ email }).select('+password');
    
// //     console.log('User found:', user ? user.email : 'none'); 
    
// //     if (!user) {
// //       return next(new ErrorResponse('Invalid credentials', 401));
// //     }

// //     console.log('Stored hash:', user.password); 
// //     console.log('Input password:', password); 

// //     const isMatch = await user.comparePassword(password);
// //     console.log('Password match:', isMatch); 

// //     if (!isMatch) {
// //       return next(new ErrorResponse('Invalid credentials', 401));
// //     }

// //     const token = user.getSignedJwtToken();
// //     console.log('Generated token:', token); 

// //     res.status(200).json({
// //       success: true,
// //       token,
// //       role: user.role,
// //       id: user._id
// //     });
// //   } catch (err) {
// //     console.error('Login error:', err); 
// //     next(err);
// //   }
// // };


// // exports.getMe = async (req, res, next) => {
// //   try {
// //     const user = await User.findById(req.user.id);
// //     res.status(200).json({
// //       success: true,
// //       data: user,
// //     });
// //   } catch (err) {
// //     next(err);
// //   }
// // };

// // // @desc    Forgot password
// // // @route   POST /api/v1/auth/forgotpassword
// // // @access  Public
// // exports.forgotPassword = async (req, res, next) => {
// //   try {
// //     const user = await User.findOne({ email: req.body.email });

// //     if (!user) {
// //       return next(new ErrorResponse('There is no user with that email', 404));
// //     }

// //     // Get reset token
// //     const resetToken = user.getResetPasswordToken();

// //     await user.save({ validateBeforeSave: false });

// //     // Create reset URL
// //     const resetUrl = `${req.protocol}://${req.get(
// //       'host'
// //     )}/api/auth/resetpassword/${resetToken}`;

// //     const message = `You are receiving this email because you (or someone else) has requested the reset of a password. Please make a PUT request to: \n\n ${resetUrl}`;

// //     try {
// //       await sendEmail({
// //         email: user.email,
// //         subject: 'Password reset token',
// //         message,
// //       });

// //       res.status(200).json({ success: true, data: 'Email sent' });
// //     } catch (err) {
// //       console.log(err);
// //       user.resetPasswordToken = undefined;
// //       user.resetPasswordExpire = undefined;

// //       await user.save({ validateBeforeSave: false });

// //       return next(new ErrorResponse('Email could not be sent', 500));
// //     }
// //   } catch (err) {
// //     next(err);
// //   }
// // };

// // // @desc    Reset password
// // // @route   PUT /api/v1/auth/resetpassword/:resettoken
// // // @access  Public
// // exports.resetPassword = async (req, res, next) => {
// //   try {
// //     // Get hashed token
// //     const resetPasswordToken = crypto
// //       .createHash('sha256')
// //       .update(req.params.resettoken)
// //       .digest('hex');

// //     const user = await User.findOne({
// //       resetPasswordToken,
// //       resetPasswordExpire: { $gt: Date.now() },
// //     });

// //     if (!user) {
// //       return next(new ErrorResponse('Invalid token', 400));
// //     }

// //     // Set new password
// //     user.password = req.body.password;
// //     user.resetPasswordToken = undefined;
// //     user.resetPasswordExpire = undefined;
// //     await user.save();

// //     sendTokenResponse(user, 200, res);
// //   } catch (err) {
// //     next(err);
// //   }
// // };

// // // Get token from model, create cookie and send response
// // const sendTokenResponse = (user, statusCode, res) => {
// //   // Create token
// //   const token = user.getSignedJwtToken();
                                                                                                                                                                                                        
// //   const options = {
// //     expires: new Date(
// //       Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
// //     ),
// //     httpOnly: true,
// //   };

// //   if (process.env.NODE_ENV === 'production') {
// //     options.secure = true;
// //   }

// //   res
// //     .status(statusCode)
// //     .cookie('token', token, options)
// //     .json({
// //       success: true,
// //       token,
// //       role: user.role,
// //     });
// // };

// const ErrorResponse = require('../utils/errorResponse');
// const User = require('../models/User');
// const sendEmail = require('../config/email');
// const crypto = require('crypto');

// // Helper function for generating reset code
// const generateResetCode = () => Math.floor(100000 + Math.random() * 900000);

// // @desc    Register user
// // @route   POST /api/v1/auth/register
// // @access  Public
// exports.register = async (req, res, next) => {
//   try {
//     const { name, email, password, role } = req.body;

//     const user = await User.create({
//       name,
//       email,
//       password,
//       role
//     });

//     const token = user.getSignedJwtToken();

//     res.status(201).json({
//       success: true,
//       token,
//       role: user.role,
//       id: user._id
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // @desc    Login user
// // @route   POST /api/v1/auth/login
// // @access  Public
// exports.login = async (req, res, next) => {
//   try {
//     const { email, password } = req.body;
    
//     if (!email || !password) {
//       return next(new ErrorResponse('Please provide an email and password', 400));
//     }

//     const user = await User.findOne({ email }).select('+password');
    
//     if (!user) {
//       return next(new ErrorResponse('Invalid credentials', 401));
//     }

//     const isMatch = await user.comparePassword(password);

//     if (!isMatch) {
//       return next(new ErrorResponse('Invalid credentials', 401));
//     }

//     const token = user.getSignedJwtToken();

//     res.status(200).json({
//       success: true,
//       token,
//       role: user.role,
//       id: user._id
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // @desc    Get current logged in user
// // @route   GET /api/v1/auth/me
// // @access  Private
// exports.getMe = async (req, res, next) => {
//   try {
//     const user = await User.findById(req.user.id);
//     res.status(200).json({
//       success: true,
//       data: user,
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // @desc    Forgot password - Send 6-digit reset code
// // @route   POST /api/v1/auth/forgotpassword
// // @access  Public
// exports.forgotPassword = async (req, res, next) => {
//   try {
//     const user = await User.findOne({ email: req.body.email });

//     if (!user) {
//       return next(new ErrorResponse('No account with that email exists', 404));
//     }

//     // Generate and save 6-digit code
//     const resetCode = generateResetCode();
//     user.resetPasswordToken = crypto
//       .createHash('sha256')
//       .update(resetCode.toString())
//       .digest('hex');
//     user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes

//     await user.save({ validateBeforeSave: false });

//     // Send email with code
//     const message = `Your password reset code is: ${resetCode}\n\nThis code will expire in 10 minutes.`;
    
//     await sendEmail({
//       email: user.email,
//       subject: 'Your Password Reset Code',
//       message
//     });

//     res.status(200).json({ 
//       success: true, 
//       message: 'Reset code sent to email',
//       email: user.email // For pre-filling in mobile app
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // @desc    Reset password with 6-digit code
// // @route   PUT /api/v1/auth/resetpassword
// // @access  Public
// exports.resetPassword = async (req, res, next) => {
//   try {
//     const { email, code, password } = req.body;

//     // Validate input
//     if (!email || !code || !password) {
//       return next(new ErrorResponse('Please provide email, code and new password', 400));
//     }

//     // Hash the provided code for comparison
//     const hashedCode = crypto
//       .createHash('sha256')
//       .update(code.toString())
//       .digest('hex');

//     // Find user with matching code and check expiration
//     const user = await User.findOne({
//       email,
//       resetPasswordToken: hashedCode,
//       resetPasswordExpire: { $gt: Date.now() }
//     });

//     if (!user) {
//       return next(new ErrorResponse('Invalid or expired code', 400));
//     }

//     // Update password and clear reset fields
//     user.password = password;
//     user.resetPasswordToken = undefined;
//     user.resetPasswordExpire = undefined;
//     await user.save();

//     // Return token response
//     sendTokenResponse(user, 200, res);
//   } catch (err) {
//     next(err);
//   }
// };

// // Helper: Send token response
// const sendTokenResponse = (user, statusCode, res) => {
//   const token = user.getSignedJwtToken();
  
//   const options = {
//     expires: new Date(
//       Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
//     ),
//     httpOnly: true,
//   };

//   if (process.env.NODE_ENV === 'production') {
//     options.secure = true;
//   }

//   res
//     .status(statusCode)
//     .cookie('token', token, options)
//     .json({
//       success: true,
//       token,
//       role: user.role,
//     });
// };



const ErrorResponse = require('../utils/errorResponse');
const User = require('../models/User');
const sendEmail = require('../config/email');
const crypto = require('crypto');

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Create user with default 'user' role
    const user = await User.create({
      name,
      email,
      password,
      role: 'user' // Default role
    });

    // Create token
    const token = user.getSignedJwtToken();

     res.status(201).json({
      success: true,
      token,
      _id: user._id,  // Add this
      id: user._id,   // Add this for compatibility
      name: user.name,
      email: user.email,
      role: user.role
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validate email & password
    if (!email || !password) {
      return next(new ErrorResponse('Please provide an email and password', 400));
    }

    // Check for user
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    // Check if password matches
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return next(new ErrorResponse('Invalid credentials', 401));
    }

    // Create token
    const token = user.getSignedJwtToken();

    res.status(200).json({
      success: true,
      token,
      user: {
         _id: user._id,  // Add this
      id: user._id,   // Add this for compatibility
      name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
};


exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
};


const generateResetCode = () => Math.floor(100000 + Math.random() * 900000);
exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });

    if (!user) {
      return res.status(200).json({ 
        success: true, 
        message: 'If this email exists, a reset code has been sent' 
      });
    }

    // Generate 6-digit code
    const resetCode = generateResetCode();
    
    // Hash and save the code
    user.resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetCode.toString())
      .digest('hex');
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
    
    // Add error handling for the save operation
    try {
      await user.save({ validateBeforeSave: false });
      console.log('User after save:', {
        resetToken: user.resetPasswordToken,
        expire: user.resetPasswordExpire
      });
    } catch (saveError) {
      console.error('Failed to save user:', saveError);
      throw new Error('Failed to save reset token');
    }

    // Send email with code
    const message = `Your password reset code is: ${resetCode}\n\nThis code will expire in 10 minutes.`;

    await sendEmail({
      email: user.email,
      subject: 'Password Reset Code',
      message
    });

    res.status(200).json({ 
      success: true, 
      message: 'Reset code sent to email',
      email: user.email
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    next(error);
  }
};


// exports.resetPassword = async (req, res, next) => {
//   try {
//     const { email, code, password } = req.body;

//     // Validate input
//     if (!email || !code || !password) {
//       return next(new ErrorResponse('Please provide email, code and new password', 400));
//     }

//      const cleanEmail = email.trim().toLowerCase(); 
//     const cleanCode = code.toString().trim();
//     if (cleanCode.length !== 6 || isNaN(cleanCode)) {
//       return next(new ErrorResponse('Code must be 6 digits', 400));
//     }

//     const hashedCode = crypto
//       .createHash('sha256')
//       .update(cleanCode)
//       .digest('hex');

//      console.log('Looking for user with:', {
//       email: cleanEmail,  
//       hashedCode,
//       currentTime: new Date()
//     });

//      const user = await User.findOne({
//       email: cleanEmail, // Use cleanEmail directly or use the regex version if you need case-insensitive search
//       resetPasswordToken: hashedCode,
//       resetPasswordExpire: { $gt: Date.now() }
//     });


//     if (!user) {
//       // Add debug to see what actually exists in DB
//       const similarUser = await User.findOne({ 
//         email: { $regex: new RegExp(`^${cleanEmail}$`, 'i') }
//     });
//       console.log('Similar user found:', similarUser);
//       return next(new ErrorResponse('Invalid or expired code', 400));
//     }

//     console.log('User found:', user.email);
//     console.log('Token expires:', user.resetPasswordExpire);

//     // Update password and clear reset fields
//     user.password = password;
//     user.resetPasswordToken = undefined;
//     user.resetPasswordExpire = undefined;
//     await user.save();

//     sendTokenResponse(user, 200, res);
//   } catch (error) {
//     console.error('Reset password error:', error);
//     next(error);
//   }
// };


exports.resetPassword = async (req, res, next) => {
  try {
    const { email, code, password } = req.body;

    // Validate input
    if (!email || !code || !password) {
      return next(new ErrorResponse('Please provide email, code and new password', 400));
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanCode = code.toString().trim();
    
    if (cleanCode.length !== 6 || isNaN(cleanCode)) {
      return next(new ErrorResponse('Code must be 6 digits', 400));
    }

    const hashedCode = crypto
      .createHash('sha256')
      .update(cleanCode)
      .digest('hex');

    const user = await User.findOne({
      email: cleanEmail,
      resetPasswordToken: hashedCode,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired code'
      });
    }

    // Update password and clear reset fields
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password reset successful'
    });

  } catch (error) {
    console.error('Reset password error:', error);
    next(error);
  }
};

// Get token from model, create cookie and send response
const sendTokenResponse = (user, statusCode, res) => {
  // Create token
  const token = user.getSignedJwtToken();

  const options = {
    expires: new Date(
      Date.now() + process.env.JWT_COOKIE_EXPIRE * 24 * 60 * 60 * 1000
    ),
    httpOnly: true
  };

  if (process.env.NODE_ENV === 'production') {
    options.secure = true;
  }

  res
    .status(statusCode)
    .cookie('token', token, options)
    .json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
}; 