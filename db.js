const { Pool } = require("pg");

const isNeonOrSsl =
  Boolean(process.env.DATABASE_URL) ||
  (process.env.PGHOST && !["localhost", "127.0.0.1"].includes(process.env.PGHOST));

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: isNeonOrSsl ? { rejectUnauthorized: false } : false,
    })
  : new Pool({
      host: process.env.PGHOST,
      port: Number(process.env.PGPORT || 5432),
      database: process.env.PGDATABASE,
      user: process.env.PGUSER,
      password: process.env.PGPASSWORD,
      ssl: isNeonOrSsl ? { rejectUnauthorized: false } : false,
    });

module.exports = pool;