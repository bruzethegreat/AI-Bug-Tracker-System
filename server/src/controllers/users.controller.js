const User = require('../models/User');
const { successResponse, errorResponse } = require('../utils/responses');
const { paginate, paginateResults } = require('../utils/pagination');

const getUsers = async (req, res) => {
  try {
    const { search, page, pageSize } = req.query;
    const { page: normalizedPage, pageSize: normalizedPageSize, skip } = paginate(page, pageSize);

    let query = {};
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('_id name email role createdAt')
        .skip(skip)
        .limit(normalizedPageSize)
        .sort({ name: 1 }),
      User.countDocuments(query)
    ]);

    const result = paginateResults(users, total, normalizedPage, normalizedPageSize);

    res.json(successResponse(result, 'Users retrieved successfully'));
  } catch (error) {
    res.status(500).json(errorResponse('Failed to get users', 500));
  }
};

module.exports = {
  getUsers
};