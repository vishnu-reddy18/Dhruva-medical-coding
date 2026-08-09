import { Request, Response } from "express";
import { loginAdmin, getDashboardStats } from "./admin.service";

export async function dashboardStats(req: Request, res: Response) {
  try {
    const data = await getDashboardStats();

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal Server Error";

    return res.status(500).json({
      success: false,
      message,
    });
  }
}

export async function adminLogin(req: Request, res: Response) {
  try {
    const { username, password } = req.body;

    const data = await loginAdmin(username, password);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Internal Server Error";

    return res.status(401).json({
      success: false,
      message,
    });
  }
}
