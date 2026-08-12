import { Request, Response, NextFunction } from "express";

import jwt from "jsonwebtoken";

/*
 * ============================================================
 * JWT SECRET
 * ============================================================
 */

const JWT_SECRET: string =
  process.env.JWT_SECRET ??
  (() => {
    throw new Error("JWT_SECRET is not defined");
  })();

/*
 * ============================================================
 * AUTH REQUEST
 * ============================================================
 */

export interface AuthRequest extends Request {
  admin?: {
    adminId: string;
    username: string;
  };

  user?: {
    userId: string;
    username: string;
  };
}

/*
 * ============================================================
 * GET BEARER TOKEN
 * ============================================================
 *
 * Expected header:
 *
 * Authorization: Bearer <JWT_TOKEN>
 *
 * ============================================================
 */

function getBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return null;
  }

  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return null;
  }

  return token;
}

/*
 * ============================================================
 * ADMIN AUTHENTICATION
 * ============================================================
 */

export function authenticateAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const token = getBearerToken(req);

    /*
     * No valid Bearer token
     */

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Invalid or missing Bearer token",
      });
    }

    /*
     * Verify JWT
     */

    const decoded = jwt.verify(token, JWT_SECRET) as {
      adminId?: string;
      username?: string;
    };

    /*
     * Admin token MUST contain adminId
     */

    if (!decoded.adminId) {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }

    /*
     * Attach admin information
     * to the request
     */

    req.admin = {
      adminId: decoded.adminId,
      username: decoded.username ?? "",
    };

    next();
  } catch (error) {
    console.error("Admin authentication error:", error);

    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }
}

/*
 * ============================================================
 * USER AUTHENTICATION
 * ============================================================
 */

export function authenticateUser(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const token = getBearerToken(req);

    /*
     * No valid Bearer token
     */

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Invalid or missing Bearer token",
      });
    }

    /*
     * Verify JWT
     */

    const decoded = jwt.verify(token, JWT_SECRET) as {
      userId?: string;
      username?: string;
    };

    /*
     * User token MUST contain userId
     */

    if (!decoded.userId) {
      return res.status(403).json({
        success: false,
        message: "User access required",
      });
    }

    /*
     * Attach user information
     * to the request
     */

    req.user = {
      userId: decoded.userId,
      username: decoded.username ?? "",
    };

    next();
  } catch (error) {
    console.error("User authentication error:", error);

    return res.status(401).json({
      success: false,
      message: "Unauthorized",
    });
  }
}
