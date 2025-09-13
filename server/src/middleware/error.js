const { errorResponse } = require('../utils/responses');

const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(error => ({
      field: error.path,
      message: error.message
    }));
    return res.status(400).json(errorResponse('Validation failed', 400, errors));
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json(errorResponse(`${field} already exists`, 409));
  }

  if (err.name === 'CastError') {
    return res.status(400).json(errorResponse('Invalid ID format', 400));
  }

  res.status(500).json(errorResponse('Internal server error', 500));
};

module.exports = errorHandler;