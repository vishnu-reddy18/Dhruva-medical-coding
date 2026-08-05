import prisma from "../config/prisma";
import { hashPassword } from "../utils/hash";

async function main() {
  const username = "admin";
  const password = "Admin@123";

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
  console.log("Password:", password);
  console.log("================================");
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
