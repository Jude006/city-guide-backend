const ErrorResponse = require('../utils/errorResponse');

const errorHandler = (err, req, res, next) => {
  console.error('[ERROR]', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    type: err.name
  });

  let error = { 
    message: err.message || 'Server Error',
    statusCode: err.statusCode || 500
  };

  // Mongoose errors
  if (err.name === 'CastError') {
    error = new ErrorResponse('Resource not found', 404);
  } else if (err.code === 11000) {
    error = new ErrorResponse('Duplicate field value', 400);
  } else if (err.name === 'ValidationError') {
    error = new ErrorResponse(Object.values(err.errors).map(v => v.message), 400);
  }

  // Only send one response
  res.status(error.statusCode).json({
    success: false,
    error: error.message
  });
};

module.exports = errorHandler;