import { parseUserAgent } from "../../utils/device";
import { Request, Response } from "express";
import {
  loginUser,
  loginAdmin,
  changePassword,
  changeAdminPassword,
} from "./auth.service";
import { AuthRequest } from "../../middleware/auth.middleware";

export async function userLogin(req: Request, res: Response) {
  try {
    const { username, password } = req.body;

    const ipAddress = req.ip || req.socket.remoteAddress || "Unknown";

    const userAgent = req.headers["user-agent"];

    const parsed = parseUserAgent(
      Array.isArray(userAgent) ? userAgent[0] : userAgent,
    );

    const browser = parsed.browser;

    const device = `${parsed.os} (${parsed.device})`;

    const data = await loginUser(
      username,
      password,
      ipAddress,
      browser,
      device,
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data,
    });
  } catch (error: any) {
    return res.status(401).json({
      success: false,
      message: error.message,
    });
  }
}

export async function userChangePassword(req: AuthRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { oldPassword, newPassword } = req.body;

    const data = await changePassword(
      req.user.userId,
      oldPassword,
      newPassword,
    );

    return res.status(200).json({
      success: true,
      message: data.message,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function adminLogin(req: Request, res: Response) {
  try {
    const { username, password } = req.body;

    const data = await loginAdmin(username, password);

    return res.status(200).json({
      success: true,
      message: "Admin login successful",
      data,
    });
  } catch (error: any) {
    return res.status(401).json({
      success: false,
      message: error.message,
    });
  }
}
export async function adminChangePassword(req: AuthRequest, res: Response) {
  try {
    if (!req.admin) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { oldPassword, newPassword } = req.body;

    const data = await changeAdminPassword(
      req.admin.adminId,
      oldPassword,
      newPassword,
    );

    return res.status(200).json({
      success: true,
      message: data.message,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}
