import express from 'express';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

const generateToken = (userId, role) => {
  return jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// Helper to normalize role (First letter uppercase, rest lowercase)
// e.g. "farmer" -> "Farmer", "CONSUMER" -> "Consumer"
const normalizeRole = (role) => {
  if (!role) return 'Farmer'; // Default
  return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
router.post('/register', async (req, res) => {
  let { username, email, password, role, mobile } = req.body;

  // Normalize role to handle case sensitivity
  role = normalizeRole(role);

  console.log(`[REGISTER ATTEMPT] Email: ${email}, Role: ${role}`);

  // missing fields validation
  if (!username || !email || !password) {
    return res.status(400).json({ message: 'Please add all required fields' });
  }

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      console.log(`[REGISTER FAILED] User already exists: ${email}`);
      return res.status(409).json({ message: 'User already exists' });
    }

    const user = await User.create({
      username,
      email,
      password,
      role,
      mobile
    });

    if (user) {
      console.log(`[REGISTER SUCCESS] Created user: ${user.email} (${user.role})`);
      res.status(201).json({
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
          mobile: user.mobile
        },
        token: generateToken(user._id, user.role)
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    console.error(`[REGISTER ERROR] ${error.message}`);
    res.status(500).json({ message: error.message });
  }
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
router.post('/login', async (req, res) => {
  const { email, password, role } = req.body;
  // We accept 'role' but we don't strictly enforce it anymore

  console.log(`[LOGIN ATTEMPT] Email: ${email}, Request Role: ${role}`);

  try {
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      // SIMPLIFICATION: We do NOT check "user.role === role" anymore.
      // If the credentials are valid, we let them in.
      // We return the USER'S ACTUAL ROLE so the frontend can distinguish functionality if needed.

      if (role && user.role !== role) {
        console.log(`[LOGIN NOTICE] Role mismatch. User is ${user.role}, requested ${role}. Allowing access anyway.`);
      }

      console.log(`[LOGIN SUCCESS] User: ${user.email} logged in as ${user.role}`);
      res.json({
        user: {
          _id: user._id,
          username: user.username,
          email: user.email,
          role: user.role, // The actual role in DB
          mobile: user.mobile
        },
        token: generateToken(user._id, user.role),
      });
    } else {
      console.log(`[LOGIN FAILED] Invalid credentials for: ${email}`);
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error(`[LOGIN ERROR] ${error.message}`);
    res.status(500).json({ message: error.message });
  }
});

export default router;
