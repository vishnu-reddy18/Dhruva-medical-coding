import prisma from "../../config/prisma";
import { comparePassword, hashPassword } from "../../utils/hash";
import { generateToken } from "../../utils/jwt";

export async function loginUser(
  username: string,
  password: string,
  ipAddress?: string,
  browser?: string,
  device?: string,
) {
  const user = await prisma.user.findUnique({
    where: {
      username,
    },
  });

  if (!user) {
    throw new Error("Invalid username or password");
  }

  if (!user.isActive) {
    throw new Error("This account has been deactivated.");
  }

  const validPassword = await comparePassword(password, user.passwordHash);

  if (!validPassword) {
    throw new Error("Invalid username or password");
  }

  await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      loginCount: {
        increment: 1,
      },
      lastLogin: new Date(),
    },
  });

  await prisma.loginHistory.create({
    data: {
      userId: user.id,
      ipAddress,
      browser,
      device,
      success: true,
    },
  });

  const token = generateToken({
    userId: user.id,
    username: user.username,
  });

  return {
    token,
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      mustChangePassword: user.mustChangePassword,
    },
  };
}

export async function changePassword(
  userId: string,
  oldPassword: string,
  newPassword: string,
) {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const validPassword = await comparePassword(oldPassword, user.passwordHash);

  if (!validPassword) {
    throw new Error("Old password is incorrect");
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      passwordHash,
      mustChangePassword: false,
    },
  });

  return {
    message: "Password changed successfully",
  };
}
