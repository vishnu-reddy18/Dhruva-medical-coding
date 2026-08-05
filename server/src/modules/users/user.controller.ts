import { Request, Response } from "express";
import {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  resetUserPassword,
  activateUser,
  deactivateUser,
  deleteUser,
  getUserLoginHistory,
  searchUsers,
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
export async function activateUserController(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const data = await activateUser(id);

    return res.status(200).json({
      success: true,
      message: data.message,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
}

export async function deactivateUserController(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const data = await deactivateUser(id);

    return res.status(200).json({
      success: true,
      message: data.message,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
}
export async function deleteUserController(req: Request, res: Response) {
  try {
    const id = req.params.id as string;

    const data = await deleteUser(id);

    return res.status(200).json({
      success: true,
      message: data.message,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
}
export async function getUserLoginHistoryController(
  req: Request,
  res: Response,
) {
  try {
    const id = req.params.id as string;

    const history = await getUserLoginHistory(id);

    return res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error: any) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
}
export async function searchUsersController(req: Request, res: Response) {
  try {
    const query = (req.query.query as string) || "";

    const users = await searchUsers(query);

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
