export const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

export const errorHandler = (error, _req, res, _next) => {
  let status = res.statusCode === 200 ? 500 : res.statusCode;
  let message = error.message || "Something went wrong";

  if (error.name === "CastError") {
    status = 404;
    message = "Resource not found";
  }
  if (error.code === 11000) {
    status = 409;
    message = "That record already exists";
  }
  if (error.name === "ValidationError") {
    status = 400;
    message = Object.values(error.errors)
      .map((item) => item.message)
      .join(", ");
  }

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  });
};

