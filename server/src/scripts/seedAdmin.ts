import "dotenv/config";

import prisma from "../config/prisma";
import { hashPassword } from "../utils/hash";

async function main() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username) {
    throw new Error("ADMIN_USERNAME environment variable is required.");
  }

  if (!password) {
    throw new Error("ADMIN_PASSWORD environment variable is required.");
  }

  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters long.");
  }

  const existingAdmin = await prisma.admin.findUnique({
    where: {
      username,
    },
  });

  if (existingAdmin) {
    console.log("✅ Admin already exists.");
    return;
  }

  const passwordHash = await hashPassword(password);

  await prisma.admin.create({
    data: {
      username,
      passwordHash,
    },
  });

  console.log("================================");
  console.log("✅ Admin created successfully!");
  console.log("Username:", username);
  console.log("================================");
}

main()
  .catch((error) => {
    console.error("❌ Failed to create admin:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
