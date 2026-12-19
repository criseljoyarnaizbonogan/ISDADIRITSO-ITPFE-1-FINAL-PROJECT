// server/controllers/auth.controller.js
// Register, log in, and "who am I".
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import * as users from '../models/user.model.js';
import { validateRegistration, validateLogin } from '../../src/js/logic.js';
import HttpError from '../utils/HttpError.js';

const BCRYPT_ROUNDS = 10;

// The token says WHO the user is (sub = user id). It is signed with JWT_SECRET,
// so the browser cannot change it without the signature check failing.
const issueToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

// POST /api/auth/register
export const register = async (req, res) => {
  const { password, ...details } = validateRegistration(req.body ?? {});
  if (await users.findByEmail(details.email)) {
    throw new HttpError(409, 'An account with this email already exists.', 'email');
  }
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await users.createUser({ ...details, passwordHash });
  res.status(201).json({ user, token: issueToken(user) });
};

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = validateLogin(req.body ?? {});
  const row = await users.findByEmail(email);
  // Same message for "no such email" and "wrong password", so nobody can find out which emails are registered.
  if (!row || !(await bcrypt.compare(password, row.password_hash))) {
    throw new HttpError(401, 'Email or password is incorrect.');
  }
  const user = users.toPublicUser(row);
  res.json({ user, token: issueToken(user) });
};

// GET /api/auth/me   (requireAuth already loaded req.user)
export const me = async (req, res) => {
  res.json({ user: req.user });
};
