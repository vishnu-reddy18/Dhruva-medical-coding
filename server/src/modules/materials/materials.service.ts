import prisma from "../../config/prisma";
import supabase from "../../config/supabase";

const BUCKET_NAME = "course-materials";

/*
 * ============================================================
 * CREATE SIGNED UPLOAD URL
 * ============================================================
 */

export async function createCourseMaterialUploadUrl(
  fileName: string,
  adminId: string,
) {
  /*
   * ----------------------------------------------------------
   * VERIFY ADMIN
   * ----------------------------------------------------------
   */

  const admin = await prisma.admin.findUnique({
    where: {
      id: adminId,
    },
  });

  if (!admin) {
    throw new Error("Admin not found");
  }

  /*
   * ----------------------------------------------------------
   * SANITIZE FILE NAME
   * ----------------------------------------------------------
   */

  const safeFileName = fileName
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_");

  /*
   * ----------------------------------------------------------
   * CREATE UNIQUE STORAGE PATH
   * ----------------------------------------------------------
   */

  const timestamp = Date.now();

  const storagePath = `${timestamp}-${safeFileName}`;

  /*
   * ----------------------------------------------------------
   * CREATE SIGNED UPLOAD URL
   * ----------------------------------------------------------
   */

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUploadUrl(storagePath);

  if (error || !data) {
    console.error("Supabase signed upload error:", error);

    throw new Error("Failed to create upload URL");
  }

  return {
    path: storagePath,
    token: data.token,
  };
}

/*
 * ============================================================
 * COMPLETE COURSE MATERIAL UPLOAD
 * ============================================================
 */

export async function completeCourseMaterialUpload(
  title: string,
  description: string | undefined,
  fileName: string,
  storagePath: string,
  adminId: string,
) {
  /*
   * ----------------------------------------------------------
   * VERIFY ADMIN
   * ----------------------------------------------------------
   */

  const admin = await prisma.admin.findUnique({
    where: {
      id: adminId,
    },
  });

  if (!admin) {
    throw new Error("Admin not found");
  }

  /*
   * ----------------------------------------------------------
   * VALIDATE STORAGE PATH
   * ----------------------------------------------------------
   */

  if (
    !storagePath ||
    storagePath.includes("..") ||
    storagePath.includes("/") ||
    storagePath.includes("\\")
  ) {
    throw new Error("Invalid storage path");
  }

  /*
   * ----------------------------------------------------------
   * VALIDATE PDF PATH
   * ----------------------------------------------------------
   */

  if (!storagePath.toLowerCase().endsWith(".pdf")) {
    throw new Error("Storage path must reference a PDF");
  }

  /*
   * ----------------------------------------------------------
   * SAVE METADATA
   * ----------------------------------------------------------
   */

  try {
    /*
     * Find the current last material.
     */

    const lastMaterial = await prisma.courseMaterial.findFirst({
      orderBy: {
        displayOrder: "desc",
      },

      select: {
        displayOrder: true,
      },
    });

    /*
     * New materials are placed at the end.
     */

    const nextDisplayOrder = (lastMaterial?.displayOrder ?? 0) + 1;

    const material = await prisma.courseMaterial.create({
      data: {
        title,
        description,
        fileName,
        storagePath,
        uploadedByAdminId: adminId,
        displayOrder: nextDisplayOrder,
      },
    });

    return material;
  } catch (error) {
    /*
     * --------------------------------------------------------
     * DATABASE FAILED
     *
     * Remove uploaded PDF to avoid orphan files.
     * --------------------------------------------------------
     */

    const { error: deleteError } = await supabase.storage
      .from(BUCKET_NAME)
      .remove([storagePath]);

    if (deleteError) {
      console.error("Failed to clean up uploaded PDF:", deleteError);
    }

    throw error;
  }
}

/*
 * ============================================================
 * GET ALL COURSE MATERIALS
 * ============================================================
 */

export async function getCourseMaterials() {
  return prisma.courseMaterial.findMany({
    orderBy: {
      displayOrder: "asc",
    },

    include: {
      uploadedByAdmin: {
        select: {
          id: true,
          username: true,
        },
      },
    },
  });
}

/*
 * ============================================================
 * GET ONE COURSE MATERIAL
 * ============================================================
 */

export async function getCourseMaterialById(id: string) {
  return prisma.courseMaterial.findUnique({
    where: {
      id,
    },

    include: {
      uploadedByAdmin: {
        select: {
          id: true,
          username: true,
        },
      },
    },
  });
}

/*
 * ============================================================
 * DELETE COURSE MATERIAL
 * ============================================================
 */

export async function deleteCourseMaterial(id: string) {
  /*
   * ----------------------------------------------------------
   * FIND MATERIAL
   * ----------------------------------------------------------
   */

  const material = await prisma.courseMaterial.findUnique({
    where: {
      id,
    },
  });

  if (!material) {
    throw new Error("Course material not found");
  }

  /*
   * ----------------------------------------------------------
   * DELETE PDF FROM SUPABASE
   * ----------------------------------------------------------
   */

  const { error: deleteError } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([material.storagePath]);

  if (deleteError) {
    console.error("Supabase delete error:", deleteError);

    throw new Error("Failed to delete PDF from storage");
  }

  /*
   * ----------------------------------------------------------
   * DELETE DATABASE RECORD
   * ----------------------------------------------------------
   */

  await prisma.courseMaterial.delete({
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
 * GET PDF FOR VIEWING
 * ============================================================
 *
 * The bucket remains PRIVATE.
 *
 * The server retrieves the PDF using Supabase's
 * server-side credentials.
 *
 * ============================================================
 */

export async function getCourseMaterialFile(id: string) {
  /*
   * ----------------------------------------------------------
   * FIND MATERIAL
   * ----------------------------------------------------------
   */

  const material = await prisma.courseMaterial.findUnique({
    where: {
      id,
    },
  });

  if (!material) {
    throw new Error("Course material not found");
  }

  /*
   * ----------------------------------------------------------
   * DOWNLOAD FROM PRIVATE SUPABASE STORAGE
   * ----------------------------------------------------------
   */

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .download(material.storagePath);

  if (error || !data) {
    console.error("Supabase download error:", error);

    throw new Error("Failed to retrieve PDF");
  }

  return {
    file: data,
    fileName: material.fileName,
  };
}

/*
 * ============================================================
 * MOVE MATERIAL UP
 * ============================================================
 */

export async function moveMaterialUp(id: string) {
  const material = await prisma.courseMaterial.findUnique({
    where: {
      id,
    },
  });

  if (!material) {
    throw new Error("Course material not found");
  }

  /*
   * Find the closest material above this one.
   */

  const previousMaterial = await prisma.courseMaterial.findFirst({
    where: {
      displayOrder: {
        lt: material.displayOrder,
      },
    },

    orderBy: {
      displayOrder: "desc",
    },
  });

  /*
   * Already at the top.
   */

  if (!previousMaterial) {
    return material;
  }

  /*
   * Swap display orders.
   */

  await prisma.$transaction([
    prisma.courseMaterial.update({
      where: {
        id: material.id,
      },

      data: {
        displayOrder: previousMaterial.displayOrder,
      },
    }),

    prisma.courseMaterial.update({
      where: {
        id: previousMaterial.id,
      },

      data: {
        displayOrder: material.displayOrder,
      },
    }),
  ]);

  return prisma.courseMaterial.findUnique({
    where: {
      id: material.id,
    },
  });
}

/*
 * ============================================================
 * MOVE MATERIAL DOWN
 * ============================================================
 */

export async function moveMaterialDown(id: string) {
  const material = await prisma.courseMaterial.findUnique({
    where: {
      id,
    },
  });

  if (!material) {
    throw new Error("Course material not found");
  }

  /*
   * Find the closest material below this one.
   */

  const nextMaterial = await prisma.courseMaterial.findFirst({
    where: {
      displayOrder: {
        gt: material.displayOrder,
      },
    },

    orderBy: {
      displayOrder: "asc",
    },
  });

  /*
   * Already at the bottom.
   */

  if (!nextMaterial) {
    return material;
  }

  /*
   * Swap display orders.
   */

  await prisma.$transaction([
    prisma.courseMaterial.update({
      where: {
        id: material.id,
      },

      data: {
        displayOrder: nextMaterial.displayOrder,
      },
    }),

    prisma.courseMaterial.update({
      where: {
        id: nextMaterial.id,
      },

      data: {
        displayOrder: material.displayOrder,
      },
    }),
  ]);

  return prisma.courseMaterial.findUnique({
    where: {
      id: material.id,
    },
  });
}
