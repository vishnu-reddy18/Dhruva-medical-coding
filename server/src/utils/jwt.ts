import jwt, { Secret, SignOptions } from "jsonwebtoken";

const JWT_SECRET: Secret = process.env.JWT_SECRET || "supersecretkey";

const options: SignOptions = {
  expiresIn: "24h",
};

export interface AdminTokenPayload {
  adminId: string;
  username: string;
}

export interface UserTokenPayload {
  userId: string;
  username: string;
}

export function generateToken(
  payload: AdminTokenPayload | UserTokenPayload
) {
  return jwt.sign(payload, JWT_SECRET, options);
}

export function verifyToken(token: string) {
  return jwt.verify(token, JWT_SECRET);
}