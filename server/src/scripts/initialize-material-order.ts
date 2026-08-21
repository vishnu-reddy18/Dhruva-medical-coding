import prisma from "../config/prisma";

async function initializeMaterialOrder() {
  console.log("Starting material order initialization...");

  const materials = await prisma.courseMaterial.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      title: true,
      createdAt: true,
      displayOrder: true,
    },
  });

  console.log(`Found ${materials.length} materials.`);

  if (materials.length === 0) {
    console.log("No materials found.");
    return;
  }

  await prisma.$transaction(
    materials.map((material, index) =>
      prisma.courseMaterial.update({
        where: {
          id: material.id,
        },
        data: {
          displayOrder: index + 1,
        },
      }),
    ),
  );

  console.log("Material order initialized successfully.");

  materials.forEach((material, index) => {
    console.log(`${index + 1}. ${material.title}`);
  });
}

initializeMaterialOrder()
  .catch((error) => {
    console.error("Failed to initialize material order:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
