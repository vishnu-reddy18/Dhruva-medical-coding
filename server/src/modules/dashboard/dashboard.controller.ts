import { Request, Response } from "express";
import {
  getDashboardStats,
  getRecentLogins,
  getAllLoginHistory,
} from "./dashboard.service";

export async function getDashboardStatsController(req: Request, res: Response) {
  try {
    const stats = await getDashboardStats();

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}
export async function recentLogins(req: Request, res: Response) {
  try {
    const data = await getRecentLogins();

    return res.json({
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
export async function allLoginHistory(req: Request, res: Response) {
  try {
    const data = await getAllLoginHistory();

    return res.status(200).json({
      success: true,
      count: data.length,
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
