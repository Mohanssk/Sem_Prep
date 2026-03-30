const errorHandler = (error, _req, res, _next) => {
  console.error('Error:', error);
  if (res.headersSent) {
    return;
  }

  return res.status(error.statusCode || 500).json({
    message: error.message || 'Internal server error',
  });
};

module.exports = { errorHandler };
