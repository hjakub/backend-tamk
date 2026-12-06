import dotenv from "dotenv";
import express from "express";
import morgan from "morgan";
import pool from "./config/db.js";
import authRouter from "./routes/auth.js";
import movieRouter from "./routes/movies.js";
import { notFoundHandler } from "./middleware/notFoundHandler.js";
import { errorHandler } from "./middleware/errorHandler.js";

dotenv.config({ path: ".env.local" });
dotenv.config();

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

app.use("/auth", authRouter);
app.use("/movies", movieRouter);

app.use(notFoundHandler);
app.use(errorHandler);


// running the server on port 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});