import User from '../models/user-model.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ 
        error: { message: 'Name, email and password are required.' } 
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ 
        error: { message: 'Password must be at least 6 characters long.' } 
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ 
        error: { message: 'Email already registered.' } 
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      passwordHash,
    });

    return res.status(201).json(newUser);

  } catch (error) {
    return res.status(500).json({ 
      error: { message: error.message } 
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        error: { message: 'Email and password are required.' } 
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ 
        error: { message: 'Invalid email or password.' } 
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        error: { message: 'Invalid email or password.' } 
      });
    }

    const token = jwt.sign(
      { sub: user._id }, 
      process.env.JWT_SECRET, 
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    return res.status(200).json({
      token,
      user,
    });

  } catch (error) {
    return res.status(500).json({ 
      error: { message: error.message } 
    });
  }
};

export const me = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({
        error: { message: 'User not found.' }
      });
    }
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({
      error: { message: error.message }
    });
  }
};