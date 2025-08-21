const jwt = require('jsonwebtoken');
const ErrorResponse = require('../utils/errorResponse');
const User = require('../models/User');


exports.protect = async (req, res, next) => {
  let token;

  console.log('Incoming Authorization Header:', req.headers.authorization); // Debug

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
    console.log('Extracted Token:', token); // Debug
  }

  if (!token) {
    console.log('No token provided');
    return next(new ErrorResponse('Not authorized - no token', 401));
  }

  try {
    console.log('JWT Secret:', process.env.JWT_SECRET); // Verify secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Decoded Token:', decoded); // Debug

    const user = await User.findById(decoded.id);
    if (!user) {
      console.log('User not found for ID:', decoded.id);
      return next(new ErrorResponse('User not found', 404));
    }

    console.log('Authenticated User:', user); // Debug
    req.user = user;
    next();
  } catch (err) {
    console.error('JWT Verification Error:', err);
    
    if (err.name === 'TokenExpiredError') {
      return next(new ErrorResponse('Token expired', 401));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(new ErrorResponse('Invalid token', 401));
    }
    
    return next(new ErrorResponse('Not authorized', 401));
  }
};

exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorResponse(
          `User role ${req.user.role} is not authorized to access this route`,
          403
        )
      );
    }
    next();
  };
};