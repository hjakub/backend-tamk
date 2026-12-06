import express from "express";
import {
  getMovies,
  getMovieById,
  addMovie,
  replaceMovie,
  updateMovie,
  deleteMovie,
} from "../controllers/movieController.js";
import { validateMovieId } from "../middleware/validateMovieId.js";
import { validateMovie } from "../middleware/validateMovie.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { authorize } from "../middleware/authorize.js";
import {
  movieCreateSchema,
  movieUpdateSchema,
} from "../validation/movieValidation.js";

const router = express.Router();

router.get("/", getMovies);
router.get("/:id", validateMovieId, getMovieById);

router.post(
  "/",
  authMiddleware,
  validateMovie(movieCreateSchema),
  addMovie
);

router.put(
  "/:id",
  authMiddleware,
  validateMovieId,
  validateMovie(movieCreateSchema),
  replaceMovie
);

router.patch(
  "/:id",
  authMiddleware,
  validateMovieId,
  validateMovie(movieUpdateSchema),
  updateMovie
);

router.delete(
  "/:id",
  authMiddleware,
  authorize("admin"),
  validateMovieId,
  deleteMovie
);

export default router;