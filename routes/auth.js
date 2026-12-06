import express from "express";
import { register, login } from "../controllers/authController.js";
import { validateMovie } from "../middleware/validateMovie.js";
import { registerSchema, loginSchema } from "../validation/authValidation.js";

const router = express.Router();

router.post("/register", validateMovie(registerSchema), register);
router.post("/login", validateMovie(loginSchema), login);

export default router;