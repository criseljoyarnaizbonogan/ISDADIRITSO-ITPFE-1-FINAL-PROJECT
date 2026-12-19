// server/middleware/auth.js
// requireAuth: only lets a request through if it carries a valid JWT:
//     Authorization: Bearer <token>
// requireRole: only lets users with one of the given roles through (403 otherwise).
import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { findById } from '../models/user.model.js';
import HttpError from '../utils/HttpError.js';

export const requireAuth = async (req, res, next) => {
  const [scheme, token] = (req.get('Authorization') ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please log in first.');

  let payload;
  try {
    payload = jwt.verify(token, config.jwtSecret); // checks the signature and the expiry date
  } catch {
    throw new HttpError(401, 'Your session has expired. Please log in again.');
  }

  // The account could have been deleted after the token was issued.
  const user = await findById(payload.sub);
  if (!user) throw new HttpError(401, 'This account no longer exists.');
  req.user = user;
  next();
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    throw new HttpError(403, `Only ${roles.join(' or ')} accounts can do this.`);
  }
  next();
};
