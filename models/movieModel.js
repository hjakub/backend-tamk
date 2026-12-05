import pool from "../config/db.js";

const SORT_ALLOW_LIST = {
  id: "id",
  year: "release_year",
  title: "title",
};

const PATCH_FIELD_MAP = {
  title: "title",
  director: "director",
  year: "release_year",
};

export async function findAll({ director, year, sortBy } = {}) {
  const conditions = [];
  const values = [];

  if (director !== undefined && String(director).trim() !== "") {
    values.push(`%${String(director).trim()}%`);
    conditions.push(`director ILIKE $${values.length}`);
  }

  if (year !== undefined) {
    values.push(year);
    conditions.push(`release_year = $${values.length}`);
  }

  let orderByColumn = "id";
  if (sortBy !== undefined) {
    if (!Object.prototype.hasOwnProperty.call(SORT_ALLOW_LIST, sortBy)) {
      const err = new Error("unsupported parameter for sortBy");
      err.statusCode = 400;
      err.code = "VALIDATION_ERROR";
      throw err;
    }
    orderByColumn = SORT_ALLOW_LIST[sortBy];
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

  queryText += ` ORDER BY ${orderByColumn}`;

  const result = await pool.query(queryText, values);
  return result.rows;
}

export async function findById(id) {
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
    [id]
  );
  return result.rows[0] || null;
}

export async function create({ title, director, year }) {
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
    [title, director, year]
  );
  return result.rows[0];
}

export async function replace(id, { title, director, year }) {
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
    [title, director, year, id]
  );
  return result.rows[0] || null;
}

export async function update(id, updates) {
  const setClauses = [];
  const values = [];

  for (const [key, column] of Object.entries(PATCH_FIELD_MAP)) {
    if (updates[key] !== undefined) {
      values.push(updates[key]);
      setClauses.push(`${column} = $${values.length}`);
    }
  }

  if (setClauses.length === 0) {
    return null;
  }

  values.push(id);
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

  return result.rows[0] || null;
}

export async function remove(id) {
  const result = await pool.query(
    `
      DELETE FROM movies
      WHERE id = $1
      RETURNING id
    `,
    [id]
  );
  return result.rows[0] || null;
}