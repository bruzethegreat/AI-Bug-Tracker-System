const jwt = require('jsonwebtoken');
const config = require('../config/env');
const User = require('../models/User');
const { errorResponse } = require('../utils/responses');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json(errorResponse('Access denied. No token provided.', 401));
    }

    const decoded = jwt.verify(token, config.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json(errorResponse('Invalid token.', 401));
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json(errorResponse('Invalid token.', 401));
  }
};

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, config.JWT_SECRET, { expiresIn: '7d' });
};

module.exports = {
  auth,
  generateToken
};