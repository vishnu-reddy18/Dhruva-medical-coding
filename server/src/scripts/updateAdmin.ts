import prisma from "../config/prisma";
import { hashPassword } from "../utils/hash";

async function main() {
  const username = "Narendra";
  const password = "Narendranaru77";

  const admin = await prisma.admin.findFirst();

  if (!admin) {
    console.log("❌ No admin account found.");
    return;
  }

  const passwordHash = await hashPassword(password);

  await prisma.admin.update({
    where: {
      id: admin.id,
    },
    data: {
      username,
      passwordHash,
    },
  });

  console.log("================================");
  console.log("✅ Admin updated successfully!");
  console.log("Username:", username);
  console.log("Password:", password);
  console.log("================================");
}

main()
  .catch((error) => {
    console.error(error);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
