import { Request, Response } from "express";
import {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  resetUserPassword,
} from "./user.service";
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

export async function getUsersController(req: Request, res: Response) {
  try {
    const users = await getAllUsers();

    return res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

export async function getUserByIdController(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const user = await getUserById(id);
    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
}
export async function updateUserController(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const { username, displayName, isActive } = req.body;

    const user = await updateUser(id, {
      username,
      displayName,
      isActive,
    });

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}
export async function resetUserPasswordController(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const data = await resetUserPassword(id);

    return res.status(200).json({
      success: true,
      message: "Password reset successfully",
      data,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
}
