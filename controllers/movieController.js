import * as movieModel from "../models/movieModel.js";

export async function getMovies(req, res) {
  const { director, year, sortBy } = req.query;
  let parsedYear;

  if (year !== undefined) {
    if (!/^-?\d+$/.test(String(year))) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "year must be a valid integer",
        },
      });
    }
    parsedYear = Number(year);
  }

  const movies = await movieModel.findAll({
    director,
    year: parsedYear,
    sortBy,
  });

  res.json(movies);
}

export async function getMovieById(req, res) {
  const movie = await movieModel.findById(res.locals.movieId);

  if (!movie) {
    return res.status(404).json({
      error: {
        code: "MOVIE_NOT_FOUND",
        message: "movie not found",
      },
    });
  }

  res.json(movie);
}

export async function addMovie(req, res) {
  const created = await movieModel.create(req.body);
  res.status(201).location(`/movies/${created.id}`).json(created);
}

export async function replaceMovie(req, res) {
  const updated = await movieModel.replace(res.locals.movieId, req.body);

  if (!updated) {
    return res.status(404).json({
      error: {
        code: "MOVIE_NOT_FOUND",
        message: "movie not found",
      },
    });
  }

  res.json(updated);
}

export async function updateMovie(req, res) {
  const updated = await movieModel.update(res.locals.movieId, req.body);

  if (!updated) {
    return res.status(404).json({
      error: {
        code: "MOVIE_NOT_FOUND",
        message: "movie not found",
      },
    });
  }

  res.json(updated);
}

export async function deleteMovie(req, res) {
  const deleted = await movieModel.remove(res.locals.movieId);

  if (!deleted) {
    return res.status(404).json({
      error: {
        code: "MOVIE_NOT_FOUND",
        message: "movie not found",
      },
    });
  }

  res.status(204).send();
}