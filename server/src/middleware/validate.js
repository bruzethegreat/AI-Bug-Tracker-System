const { errorResponse } = require('../utils/responses');

const validate = (schema) => {
  return (req, res, next) => {
    try {
      const validatedData = schema.parse(req.body);
      req.body = validatedData;
      next();
    } catch (error) {
      const errors = error.errors?.map(err => ({
        field: err.path.join('.'),
        message: err.message
      }));

      return res.status(400).json(errorResponse('Validation failed', 400, errors));
    }
  };
};

module.exports = validate;