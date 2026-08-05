import { Request, Response } from "express";
import { loginUser } from "./auth.service";

export async function userLogin(req: Request, res: Response) {
  try {
    const { username, password } = req.body;

    const data = await loginUser(username, password);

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
