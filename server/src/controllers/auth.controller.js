const User = require('../models/User');
const { generateToken } = require('../middleware/auth');
const { successResponse, errorResponse } = require('../utils/responses');

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json(errorResponse('Email already registered', 409));
    }

    const user = new User({
      name,
      email,
      passwordHash: password
    });

    await user.save();

    const token = generateToken(user._id);

    res.status(201).json(successResponse({
      user: user.toJSON(),
      token
    }, 'User registered successfully', 201));
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json(errorResponse('Registration failed', 500));
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json(errorResponse('Invalid credentials', 401));
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json(errorResponse('Invalid credentials', 401));
    }

    const token = generateToken(user._id);

    res.json(successResponse({
      user: user.toJSON(),
      token
    }, 'Login successful'));
  } catch (error) {
    res.status(500).json(errorResponse('Login failed', 500));
  }
};

const getMe = async (req, res) => {
  try {
    res.json(successResponse({
      user: req.user.toJSON()
    }, 'User profile retrieved'));
  } catch (error) {
    res.status(500).json(errorResponse('Failed to get user profile', 500));
  }
};

module.exports = {
  register,
  login,
  getMe
};