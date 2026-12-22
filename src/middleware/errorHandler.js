function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;

  const message = statusCode === 500 ? "Internal Server Error" : err.message;

  res.status(statusCode).json({
    error: {
      message,
      requestId: req.id,
      ...(err.details && { details: err.details }),
    },
  });
}

export default errorHandler;
