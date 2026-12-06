import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import * as userModel from "../models/userModel.js";

function getJwtSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  return process.env.JWT_SECRET;
}

export async function register(req, res) {
  const { email, password } = req.body;

  const existingUser = await userModel.findByEmail(email);
  if (existingUser) {
    return res.status(409).json({
      error: {
        code: "USER_ALREADY_EXISTS",
        message: "a user with this email already exists",
      },
    });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const createdUser = await userModel.create({
    email,
    passwordHash,
    role: "user",
  });

  res.status(201).json({
    user: createdUser,
  });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findByEmail(email);
  if (!user) {
    return res.status(401).json({
      error: {
        code: "INVALID_CREDENTIALS",
        message: "invalid email or password",
      },
    });
  }

  const passwordMatches = await bcrypt.compare(password, user.password_hash);
  if (!passwordMatches) {
    return res.status(401).json({
      error: {
        code: "INVALID_CREDENTIALS",
        message: "invalid email or password",
      },
    });
  }

  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  const token = jwt.sign(payload, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || "1h",
  });

  res.json({ token });
}