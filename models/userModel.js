import pool from "../config/db.js";

export async function findByEmail(email) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const result = await pool.query(
    `
      SELECT
        id,
        email,
        password_hash,
        role,
        created_at
      FROM users
      WHERE LOWER(email) = $1
    `,
    [normalizedEmail]
  );
  return result.rows[0] || null;
}

export async function findById(id) {
  const result = await pool.query(
    `
      SELECT
        id,
        email,
        role,
        created_at
      FROM users
      WHERE id = $1
    `,
    [id]
  );
  return result.rows[0] || null;
}

export async function create({ email, passwordHash, role = "user" }) {
  const normalizedEmail = String(email).trim().toLowerCase();
  const result = await pool.query(
    `
      INSERT INTO users (
        email,
        password_hash,
        role
      )
      VALUES ($1, $2, $3)
      RETURNING
        id,
        email,
        role,
        created_at
    `,
    [normalizedEmail, passwordHash, role]
  );
  return result.rows[0];
}