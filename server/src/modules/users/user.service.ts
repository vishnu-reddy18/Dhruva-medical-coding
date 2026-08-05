import prisma from "../../config/prisma";
import { hashPassword } from "../../utils/hash";
import { generateTemporaryPassword } from "../../utils/password";

interface CreateUserInput {
  username: string;
  displayName: string;
}

export async function createUser(data: CreateUserInput) {
  const existingUser = await prisma.user.findUnique({
    where: {
      username: data.username,
    },
  });

  if (existingUser) {
    throw new Error("Username already exists");
  }

  const temporaryPassword = generateTemporaryPassword();

  const passwordHash = await hashPassword(temporaryPassword);

  const user = await prisma.user.create({
    data: {
      username: data.username,
      displayName: data.displayName,
      passwordHash,
    },
  });

  return {
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      isActive: user.isActive,
      mustChangePassword: user.mustChangePassword,
      createdAt: user.createdAt,
    },
    temporaryPassword,
  };
}

export async function getAllUsers() {
  return prisma.user.findMany({
    select: {
      id: true,
      username: true,
      displayName: true,
      isActive: true,
      loginCount: true,
      lastLogin: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

export async function getUserById(id: string) {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      username: true,
      displayName: true,
      isActive: true,
      mustChangePassword: true,
      loginCount: true,
      lastLogin: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  return user;
}
export async function updateUser(
  id: string,
  data: {
    username?: string;
    displayName?: string;
    isActive?: boolean;
  },
) {
  const existingUser = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!existingUser) {
    throw new Error("User not found");
  }

  // Check if username already exists
  if (data.username && data.username !== existingUser.username) {
    const usernameExists = await prisma.user.findUnique({
      where: {
        username: data.username,
      },
    });

    if (usernameExists) {
      throw new Error("Username already exists");
    }
  }

  const updatedUser = await prisma.user.update({
    where: {
      id,
    },
    data: {
      username: data.username,
      displayName: data.displayName,
      isActive: data.isActive,
    },
    select: {
      id: true,
      username: true,
      displayName: true,
      isActive: true,
      mustChangePassword: true,
      loginCount: true,
      lastLogin: true,
      createdAt: true,
    },
  });

  return updatedUser;
}
export async function resetUserPassword(id: string) {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const temporaryPassword = generateTemporaryPassword();

  const passwordHash = await hashPassword(temporaryPassword);

  await prisma.user.update({
    where: {
      id,
    },
    data: {
      passwordHash,
      mustChangePassword: true,
    },
  });

  return {
    temporaryPassword,
  };
}
export async function activateUser(id: string) {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  await prisma.user.update({
    where: {
      id,
    },
    data: {
      isActive: true,
    },
  });

  return {
    message: "User activated successfully",
  };
}

export async function deactivateUser(id: string) {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  await prisma.user.update({
    where: {
      id,
    },
    data: {
      isActive: false,
    },
  });

  return {
    message: "User deactivated successfully",
  };
}
export async function deleteUser(id: string) {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  // Delete login history first
  await prisma.loginHistory.deleteMany({
    where: {
      userId: id,
    },
  });

  // Delete user
  await prisma.user.delete({
    where: {
      id,
    },
  });

  return {
    message: "User deleted successfully",
  };
}
export async function getUserLoginHistory(id: string) {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const history = await prisma.loginHistory.findMany({
    where: {
      userId: id,
    },
    orderBy: {
      loginTime: "desc",
    },
    select: {
      id: true,
      loginTime: true,
      ipAddress: true,
      browser: true,
      device: true,
      success: true,
    },
  });

  return history;
}
export async function searchUsers(query: string) {
  return await prisma.user.findMany({
    where: {
      OR: [
        {
          username: {
            contains: query,
            mode: "insensitive",
          },
        },
        {
          displayName: {
            contains: query,
            mode: "insensitive",
          },
        },
      ],
    },
    select: {
      id: true,
      username: true,
      displayName: true,
      isActive: true,
      loginCount: true,
      lastLogin: true,
      createdAt: true,
    },
    orderBy: {
      displayName: "asc",
    },
  });
}
