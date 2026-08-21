import prisma from "../../config/prisma";

/*
 * ============================================================
 * GET ALL RESOURCE LINKS
 * ============================================================
 */

export async function getResourceLinks() {
  return prisma.resourceLink.findMany({
    orderBy: {
      displayOrder: "asc",
    },
  });
}

/*
 * ============================================================
 * GET ONE RESOURCE LINK
 * ============================================================
 */

export async function getResourceLinkById(id: string) {
  return prisma.resourceLink.findUnique({
    where: {
      id,
    },
  });
}

/*
 * ============================================================
 * CREATE RESOURCE LINK
 * ============================================================
 */

export async function createResourceLink(title: string, url: string) {
  /*
   * Find the last link.
   */

  const lastLink = await prisma.resourceLink.findFirst({
    orderBy: {
      displayOrder: "desc",
    },

    select: {
      displayOrder: true,
    },
  });

  /*
   * New links are added to the end.
   */

  const nextDisplayOrder = (lastLink?.displayOrder ?? 0) + 1;

  return prisma.resourceLink.create({
    data: {
      title,
      url,
      displayOrder: nextDisplayOrder,
    },
  });
}

/*
 * ============================================================
 * UPDATE RESOURCE LINK
 * ============================================================
 */

export async function updateResourceLink(
  id: string,
  title: string,
  url: string,
) {
  const existingLink = await prisma.resourceLink.findUnique({
    where: {
      id,
    },
  });

  if (!existingLink) {
    throw new Error("Resource link not found");
  }

  return prisma.resourceLink.update({
    where: {
      id,
    },

    data: {
      title,
      url,
    },
  });
}

/*
 * ============================================================
 * DELETE RESOURCE LINK
 * ============================================================
 */

export async function deleteResourceLink(id: string) {
  const existingLink = await prisma.resourceLink.findUnique({
    where: {
      id,
    },
  });

  if (!existingLink) {
    throw new Error("Resource link not found");
  }

  await prisma.resourceLink.delete({
    where: {
      id,
    },
  });

  return {
    success: true,
  };
}

/*
 * ============================================================
 * MOVE RESOURCE LINK UP
 * ============================================================
 */

export async function moveResourceLinkUp(id: string) {
  const link = await prisma.resourceLink.findUnique({
    where: {
      id,
    },
  });

  if (!link) {
    throw new Error("Resource link not found");
  }

  /*
   * Find the closest link above.
   */

  const previousLink = await prisma.resourceLink.findFirst({
    where: {
      displayOrder: {
        lt: link.displayOrder,
      },
    },

    orderBy: {
      displayOrder: "desc",
    },
  });

  /*
   * Already at the top.
   */

  if (!previousLink) {
    return link;
  }

  /*
   * Swap positions.
   */

  await prisma.$transaction([
    prisma.resourceLink.update({
      where: {
        id: link.id,
      },

      data: {
        displayOrder: previousLink.displayOrder,
      },
    }),

    prisma.resourceLink.update({
      where: {
        id: previousLink.id,
      },

      data: {
        displayOrder: link.displayOrder,
      },
    }),
  ]);

  return prisma.resourceLink.findUnique({
    where: {
      id: link.id,
    },
  });
}

/*
 * ============================================================
 * MOVE RESOURCE LINK DOWN
 * ============================================================
 */

export async function moveResourceLinkDown(id: string) {
  const link = await prisma.resourceLink.findUnique({
    where: {
      id,
    },
  });

  if (!link) {
    throw new Error("Resource link not found");
  }

  /*
   * Find the closest link below.
   */

  const nextLink = await prisma.resourceLink.findFirst({
    where: {
      displayOrder: {
        gt: link.displayOrder,
      },
    },

    orderBy: {
      displayOrder: "asc",
    },
  });

  /*
   * Already at the bottom.
   */

  if (!nextLink) {
    return link;
  }

  /*
   * Swap positions.
   */

  await prisma.$transaction([
    prisma.resourceLink.update({
      where: {
        id: link.id,
      },

      data: {
        displayOrder: nextLink.displayOrder,
      },
    }),

    prisma.resourceLink.update({
      where: {
        id: nextLink.id,
      },

      data: {
        displayOrder: link.displayOrder,
      },
    }),
  ]);

  return prisma.resourceLink.findUnique({
    where: {
      id: link.id,
    },
  });
}
