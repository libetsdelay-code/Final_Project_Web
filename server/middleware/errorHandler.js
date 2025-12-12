/**
 * Global error handler middleware
 */
function errorHandler(error, req, res, next) {
  console.error('Unhandled error:', error);
  return res.status(500).json({ message: 'Internal server error' });
}

/**
 * 404 handler for unmatched routes
 */
function notFoundHandler(req, res) {
  return res.status(404).json({ message: 'Route not found' });
}

module.exports = {
  errorHandler,
  notFoundHandler
};

