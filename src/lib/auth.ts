import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET;

export type StoredUser = { email: string; passwordHash: string };

export function isStoredUser(value: unknown): value is StoredUser {
  return typeof value === "object" && value !== null &&
    "email" in value && typeof value.email === "string" &&
    "passwordHash" in value && typeof value.passwordHash === "string";
}

export function signToken(payload: jwt.JwtPayload, opts?: jwt.SignOptions) {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured.");
  }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d", ...opts });
}

export function verifyToken(token: string): jwt.JwtPayload | null {
  if (!JWT_SECRET) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return typeof decoded === "string" ? null : decoded;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}
