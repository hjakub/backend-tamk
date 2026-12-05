export function validateMovieId(req, res, next) {
  const rawId = req.params.id;

  if (!/^\d+$/.test(rawId)) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "id must be a valid positive integer",
      },
    });
  }

  const parsed = Number(rawId);
  if (!Number.isSafeInteger(parsed) || parsed <= 0) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "id must be a valid positive integer",
      },
    });
  }

  res.locals.movieId = parsed;
  next();
}