import { Request, Response } from "express";
import { createUser } from "./user.service";

export async function createUserController(req: Request, res: Response) {
  try {
    const { username, displayName } = req.body;

    const data = await createUser({
      username,
      displayName,
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}
