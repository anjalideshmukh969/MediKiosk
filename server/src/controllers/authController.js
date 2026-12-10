import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

// The login token lives in a cookie that JavaScript cannot read (httpOnly)
const cookieOptions = {
  httpOnly: true,                                // browser JS cannot read it, so XSS cannot steal it
  secure: process.env.NODE_ENV === "production", // HTTPS only in production (localhost has no HTTPS)
  sameSite: "lax",                               // not sent on most cross-site requests (CSRF)
  maxAge: 60 * 60 * 1000,                        // 1 hour
};

const makeToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "1h" });

// only safe fields go to the browser (never the password hash)
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, preferredLanguage: u.preferredLanguage });

// POST /api/auth/register: always creates a PATIENT
export const register = async (req, res) => {
  const { name, email, password, phone, preferredLanguage } = req.body;

  if (await User.findOne({ email }))
    return res.status(409).json({ message: "This email is already registered" });

  const hash = await bcrypt.hash(password, 12);
  let user;
  try {
    // role is forced to "patient": nobody can register themselves as a doctor
    user = await User.create({ name, email, password: hash, phone, preferredLanguage, role: "patient" });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: "This email is already registered" });
    throw err;
  }
  res.cookie("token", makeToken(user), cookieOptions);
  res.status(201).json({ message: "Registered successfully", user: publicUser(user) });
};

// POST /api/auth/login: used by both patients and doctors
export const login = async (req, res) => {
  const { email, password } = req.body;

  // password is hidden by default, so we ask for it here
  const user = await User.findOne({ email }).select("+password");

  // ONE message for wrong email, wrong password or disabled account
  if (!user || !user.isActive || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: "Invalid email or password" });

  res.cookie("token", makeToken(user), cookieOptions);
  res.json({ message: "Logged in", user: publicUser(user) });
};

// POST /api/auth/logout
export const logout = (req, res) => {
  res.clearCookie("token", cookieOptions);
  res.json({ message: "Logged out" });
};

// GET /api/auth/me: who am I? (the frontend calls this when the page loads)
export const me = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user || !user.isActive) return res.status(401).json({ message: "Please log in" });
  res.json({ user: publicUser(user) });
};
