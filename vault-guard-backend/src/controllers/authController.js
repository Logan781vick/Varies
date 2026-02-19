import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import { createUser, findUserByEmail, findUserById, emailExists } from '../models/userModel.js';
import { storeRefreshToken, findRefreshToken, deleteRefreshTokenById, deleteRefreshTokensForUser } from '../models/refreshTokenModel.js';
import { hashToken } from '../utils/hash.js';

const ACCESS_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES || '15m';
const REFRESH_EXPIRES_SECONDS = parseInt(process.env.REFRESH_TOKEN_EXPIRES_SECONDS || '604800'); // 7 days

function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: ACCESS_EXPIRES });
}

function signRefreshToken() {
  return jwt.sign({ t: Date.now() }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: `${REFRESH_EXPIRES_SECONDS}s` });
}

export async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password, name, role } = req.body;
    if (await emailExists(email)) return res.status(409).json({ message: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await createUser({ email, passwordHash, role: role || 'Teller1', name });

    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const accessToken = signAccessToken(user);
    const refreshToken = signRefreshToken();
    const refreshHash = hashToken(refreshToken);
    const expiresAt = new Date(Date.now() + REFRESH_EXPIRES_SECONDS * 1000);
    await storeRefreshToken({ userId: user.id, tokenHash: refreshHash, expiresAt });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: REFRESH_EXPIRES_SECONDS * 1000
    });

    res.json({ accessToken, user: { id: user.id, email: user.email, role: user.role, name: user.name } });
  } catch (err) {
    next(err);
  }
}

export async function logout(req, res, next) {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      const found = findRefreshToken(hashToken(token));
      if (found) await deleteRefreshTokenById(found.id);
    }
    res.clearCookie('refreshToken');
    res.json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req, res, next) {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) return res.status(401).json({ message: 'No refresh token' });
    const tokenHash = hashToken(token);
    const stored = await findRefreshToken(tokenHash);
    if (!stored) return res.status(401).json({ message: 'Invalid refresh token' });

    // verify token signature
    try {
      jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    } catch (err) {
      await deleteRefreshTokenById(stored.id);
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const user = await findUserById(stored.user_id);
    if (!user) return res.status(401).json({ message: 'User not found' });

    const accessToken = signAccessToken(user);
    res.json({ accessToken });
  } catch (err) {
    next(err);
  }
}

export async function profile(req, res, next) {
  try {
    const user = await findUserById(req.user.sub);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}
