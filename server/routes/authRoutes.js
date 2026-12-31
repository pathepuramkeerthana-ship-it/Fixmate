import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

function createToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

function formatUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    skills: user.skills,
    experience: user.experience,
    pricePerVisit: user.pricePerVisit,
    isAvailable: user.isAvailable,
  };
}

// POST /api/auth/register -> create a new customer or provider account
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, skills } = req.body;

    if (!name || !email || !password) {
      return res
        .status(400)
        .json({ message: "Name, email, and password are required." });
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long." });
    }

    const chosenRole = role || "customer";
    if (!["customer", "provider"].includes(chosenRole)) {
      return res
        .status(400)
        .json({ message: "Role must be customer or provider." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: chosenRole,
      skills: chosenRole === "provider" ? (skills || "").trim() : "",
    });

    const token = createToken(user);

    res.status(201).json({
      message: "Account created successfully!",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    res.status(500).json({ message: "Could not register account." });
  }
});

// POST /api/auth/login -> verify email & password and return a token
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const token = createToken(user);

    res.json({
      message: "Login successful!",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    res.status(500).json({ message: "Could not log in." });
  }
});

// GET /api/auth/me -> return the currently logged-in user (protected)
router.get("/me", protect, (req, res) => {
  res.json({ user: formatUser(req.user) });
});

export default router;
