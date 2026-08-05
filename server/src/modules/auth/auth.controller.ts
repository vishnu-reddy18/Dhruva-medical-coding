import { parseUserAgent } from "../../utils/device";
import { Request, Response } from "express";
import { loginUser, changePassword } from "./auth.service";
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
