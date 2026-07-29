import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_SECRET = process.env.JWT_SECRET || "change-me-dev-secret";

export function signToken(payload: any, opts?: jwt.SignOptions) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d", ...(opts || {}) });
}

export function verifyToken(token: string) {
  try {
    return jwt.verify(token, JWT_SECRET) as any;
  } catch (err) {    return null;  }}

export async function hashPassword(password: string) {  return bcrypt.hash(password, 10);}

export async function comparePassword(password: string, hash: string) {  return bcrypt.compare(password, hash);}
