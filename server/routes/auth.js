import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { User } from "../models/user.js";

const router = Router();
const PASSWORD_COST = 12;
const TOKEN_LIFETIME = "1d";

function getJwtSecret(res) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ message: "Authentication is not configured" });
    return null;
  }
  return secret;
}

function createToken(userId, secret) {
  return jwt.sign({}, secret, {
    subject: userId.toString(),
    expiresIn: TOKEN_LIFETIME,
  });
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  };
}

router.post("/signup", async (req, res) => {
  const name = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!name || !email || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) {
    return res.status(400).json({
      message: "Provide a name, valid email, and password of at least 8 characters",
    });
  }

  const secret = getJwtSecret(res);
  if (!secret) return;

  try {
    const passwordHash = await bcrypt.hash(password, PASSWORD_COST);
    const user = await User.create({ name, email, passwordHash });
    const token = createToken(user._id, secret);

    return res.status(201).json({ token, user: publicUser(user) });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists" });
    }
    console.error("Signup failed:", error.name || "request error", error.code || "");
    return res.status(500).json({ message: "Unable to create account" });
  }
});

router.post("/login", async (req, res) => {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const secret = getJwtSecret(res);
  if (!secret) return;

  try {
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = createToken(user._id, secret);
    return res.json({ token, user: publicUser(user) });
  } catch (error) {
    console.error("Login failed:", error.name || "request error", error.code || "");
    return res.status(500).json({ message: "Unable to log in" });
  }
});

export default router;
