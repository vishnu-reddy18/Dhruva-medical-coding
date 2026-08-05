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

  // Generate a temporary password
  const temporaryPassword = generateTemporaryPassword();

  // Hash the temporary password
  const passwordHash = await hashPassword(temporaryPassword);

  // Create the user
  const user = await prisma.user.create({
    data: {
      username: data.username,
      displayName: data.displayName,
      passwordHash,
    },
  });

  // Return user details along with temporary password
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
