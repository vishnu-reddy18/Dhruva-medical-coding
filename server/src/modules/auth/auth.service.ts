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
export async function loginAdmin(username: string, password: string) {
  const admin = await prisma.admin.findUnique({
    where: {
      username,
    },
  });

  if (!admin) {
    throw new Error("Invalid username or password");
  }

  const validPassword = await comparePassword(password, admin.passwordHash);

  if (!validPassword) {
    throw new Error("Invalid username or password");
  }

  const token = generateToken({
    adminId: admin.id,
    username: admin.username,
  });

  return {
    token,

    admin: {
      id: admin.id,
      username: admin.username,
    },
  };
}
export async function changeAdminPassword(
  adminId: string,
  oldPassword: string,
  newPassword: string,
) {
  const admin = await prisma.admin.findUnique({
    where: {
      id: adminId,
    },
  });

  if (!admin) {
    throw new Error("Admin not found");
  }

  const validPassword = await comparePassword(oldPassword, admin.passwordHash);

  if (!validPassword) {
    throw new Error("Current password is incorrect");
  }

  if (oldPassword === newPassword) {
    throw new Error("New password must be different from the current password");
  }

  if (newPassword.length < 8) {
    throw new Error("New password must contain at least 8 characters");
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.admin.update({
    where: {
      id: admin.id,
    },
    data: {
      passwordHash,
    },
  });

  return {
    message: "Admin password changed successfully",
  };
}
