const successResponse = (data, message = 'Success', statusCode = 200) => ({
  success: true,
  message,
  data,
  statusCode
});

const errorResponse = (message, statusCode = 500, errors = null) => ({
  success: false,
  message,
  statusCode,
  errors
});

module.exports = {
  successResponse,
  errorResponse
};