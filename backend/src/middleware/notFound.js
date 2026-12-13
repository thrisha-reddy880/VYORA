/**
 * 404 handler - runs when no route matched the request.
 * It must stay after all routes and before the error handler.
 */
const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

export default notFound;
