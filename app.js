require("dotenv").config({ path: ".env.local" });
require("dotenv").config();

const express = require("express");
const morgan = require("morgan");
const pool = require("./db");

const app = express();

app.use(express.json());
app.use(morgan("dev"));

// health check
app.get("/health/database", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT NOW() AS database_time");
    res.json({
      status: "ok",
      databaseTime: result.rows[0].database_time,
    });
  } catch (error) {
    next(error);
  }
});

// validation function
function validateMovie(body, partial = false) {
  const errors = [];
  const maximumYear = new Date().getFullYear() + 5;

  if (!partial && body.title === undefined) {
    errors.push("title is required");
  }
  if (
    body.title !== undefined &&
    (typeof body.title !== "string" || body.title.trim().length === 0)
  ) {
    errors.push("title must be a non-empty string");
  }

  if (!partial && body.director === undefined) {
    errors.push("director is required");
  }
  if (
    body.director !== undefined &&
    (typeof body.director !== "string" || body.director.trim().length === 0)
  ) {
    errors.push("director must be a non-empty string");
  }

  if (!partial && body.year === undefined) {
    errors.push("year is required");
  }
  if (
    body.year !== undefined &&
    (!Number.isInteger(body.year) ||
      body.year < 1888 ||
      body.year > maximumYear)
  ) {
    errors.push("year must be a valid integer");
  }

  return errors;
}

// validates, converts id parameter to safe positive int
function parsePositiveIntId(rawId) {
  if (!/^\d+$/.test(rawId)) return null;
  const parsed = Number(rawId);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

// GET /movies
app.get("/movies", async (req, res, next) => {
  try {
    const { director, year, sortBy } = req.query;
    const conditions = [];
    const values = [];

    if (director !== undefined && String(director).trim() !== "") {
      values.push(`%${String(director).trim()}%`);
      conditions.push(`director ILIKE $${values.length}`);
    }

    if (year !== undefined) {
      const parsedYear = Number(year);
      if (!Number.isInteger(parsedYear)) {
        return res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: "year must be a valid integer",
          },
        });
      }
      values.push(parsedYear);
      conditions.push(`release_year = $${values.length}`);
    }

    const sortAllowList = {
      id: "id",
      year: "release_year",
      title: "title",
    };

    let orderByClause = "id";
    if (sortBy !== undefined) {
      if (!Object.prototype.hasOwnProperty.call(sortAllowList, sortBy)) {
        return res.status(400).json({
          error: {
            code: "VALIDATION_ERROR",
            message: "unsupported parameter for sortBy",
          },
        });
      }
      orderByClause = sortAllowList[sortBy];
    }

    let queryText = `
      SELECT
        id,
        title,
        director,
        release_year AS year
      FROM movies
    `;

    if (conditions.length > 0) {
      queryText += ` WHERE ${conditions.join(" AND ")}`;
    }

    queryText += ` ORDER BY ${orderByClause}`;

    const result = await pool.query(queryText, values);
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

// GET /movies/:id
app.get("/movies/:id", async (req, res, next) => {
  try {
    const movieId = parsePositiveIntId(req.params.id);
    if (!movieId) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "id must be a valid positive integer",
        },
      });
    }

    const result = await pool.query(
      `
        SELECT
          id,
          title,
          director,
          release_year AS year
        FROM movies
        WHERE id = $1
      `,
      [movieId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: {
          code: "MOVIE_NOT_FOUND",
          message: "movie not found",
        },
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// POST /movies
app.post("/movies", async (req, res, next) => {
  try {
    const errors = validateMovie(req.body, false);
    if (errors.length > 0) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "movie data is invalid",
          details: errors,
        },
      });
    }

    const { title, director, year } = req.body;
    const result = await pool.query(
      `
        INSERT INTO movies (
          title,
          director,
          release_year
        )
        VALUES ($1, $2, $3)
        RETURNING
          id,
          title,
          director,
          release_year AS year
      `,
      [title.trim(), director.trim(), year]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// PUT /movies/:id
app.put("/movies/:id", async (req, res, next) => {
  try {
    const movieId = parsePositiveIntId(req.params.id);
    if (!movieId) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "id must be a valid positive integer",
        },
      });
    }

    const errors = validateMovie(req.body, false);
    if (errors.length > 0) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "movie data is invalid",
          details: errors,
        },
      });
    }

    const { title, director, year } = req.body;
    const result = await pool.query(
      `
        UPDATE movies
        SET
          title = $1,
          director = $2,
          release_year = $3
        WHERE id = $4
        RETURNING
          id,
          title,
          director,
          release_year AS year
      `,
      [title.trim(), director.trim(), year, movieId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: {
          code: "MOVIE_NOT_FOUND",
          message: "movie not found",
        },
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// PATCH /movies/:id
app.patch("/movies/:id", async (req, res, next) => {
  try {
    const movieId = parsePositiveIntId(req.params.id);
    if (!movieId) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "id must be a valid positive integer",
        },
      });
    }

    const errors = validateMovie(req.body, true);
    if (errors.length > 0) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "movie data is invalid",
          details: errors,
        },
      });
    }

    const allowedFields = {
      title: "title",
      director: "director",
      year: "release_year",
    };

    const setClauses = [];
    const values = [];

    for (const [bodyKey, dbColumn] of Object.entries(allowedFields)) {
      if (req.body[bodyKey] !== undefined) {
        const val =
          typeof req.body[bodyKey] === "string"
            ? req.body[bodyKey].trim()
            : req.body[bodyKey];
        values.push(val);
        setClauses.push(`${dbColumn} = $${values.length}`);
      }
    }

    if (setClauses.length === 0) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "at least one valid field must be provided for update",
        },
      });
    }

    values.push(movieId);
    const idPlaceholder = `$${values.length}`;

    const result = await pool.query(
      `
        UPDATE movies
        SET ${setClauses.join(", ")}
        WHERE id = ${idPlaceholder}
        RETURNING
          id,
          title,
          director,
          release_year AS year
      `,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: {
          code: "MOVIE_NOT_FOUND",
          message: "movie not found",
        },
      });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// DELETE /movies/:id
app.delete("/movies/:id", async (req, res, next) => {
  try {
    const movieId = parsePositiveIntId(req.params.id);
    if (!movieId) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: "id must be a valid positive integer",
        },
      });
    }

    const result = await pool.query(
      `
        DELETE FROM movies
        WHERE id = $1
        RETURNING id
      `,
      [movieId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: {
          code: "MOVIE_NOT_FOUND",
          message: "movie not found",
        },
      });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

// unknown route middleware
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: "ROUTE_NOT_FOUND",
      message: "the requested route does not exist",
    },
  });
});

// error-handling middleware
app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "an unexpected server error occurred",
    },
  });
});

// running the server on port 3000
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:3000`);
});