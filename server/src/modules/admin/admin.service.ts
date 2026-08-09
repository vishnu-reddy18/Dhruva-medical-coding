import prisma from "../../config/prisma";
import { comparePassword } from "../../utils/hash";
import { generateToken } from "../../utils/jwt";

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
export async function getDashboardStats() {
  const totalUsers = await prisma.user.count();

  const activeUsers = await prisma.user.count({
    where: {
      isActive: true,
    },
  });

  const inactiveUsers = await prisma.user.count({
    where: {
      isActive: false,
    },
  });

  const pendingPasswordChanges = await prisma.user.count({
    where: {
      mustChangePassword: true,
    },
  });

  return {
    totalUsers,
    activeUsers,
    inactiveUsers,
    pendingPasswordChanges,
  };
}
