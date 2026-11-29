const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error in non-production environments
  if (process.env.NODE_ENV !== 'production') {
    console.error(err);
  }

  // Mongoose bad ObjectId (sanitize value to prevent reflected XSS/injection)
  if (err.name === 'CastError') {
    const cleanId = String(err.value).replace(/[^a-zA-Z0-9_-]/g, '');
    const message = `Resource not found with id of ${cleanId}`;
    error = { message, statusCode: 404 };
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    error = { message, statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(val => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    error = { message: 'Invalid authentication token', statusCode: 401 };
  }
  if (err.name === 'TokenExpiredError') {
    error = { message: 'Authentication token has expired', statusCode: 401 };
  }

  const statusCode = error.statusCode || 500;
  // In production, prevent leaking internal server error details on 500 errors
  let displayMessage = error.message || 'Server Error';
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    displayMessage = 'Internal Server Error';
  }

  res.status(statusCode).json({
    success: false,
    error: displayMessage
  });
};

module.exports = errorHandler;
