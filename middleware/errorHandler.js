export function errorHandler(err, req, res, next) {
  if (err.statusCode === 400 || err.code === "VALIDATION_ERROR") {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: err.message,
      },
    });
  }

  console.error(err);
  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "an unexpected server error occurred",
    },
  });
}