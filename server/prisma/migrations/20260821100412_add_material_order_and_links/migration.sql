-- AlterTable
ALTER TABLE "CourseMaterial" ADD COLUMN     "displayOrder" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "MaterialLink" (
    "id" TEXT NOT NULL,
    "materialId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaterialLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "MaterialLink_materialId_idx" ON "MaterialLink"("materialId");

-- CreateIndex
CREATE INDEX "CourseMaterial_displayOrder_idx" ON "CourseMaterial"("displayOrder");

-- AddForeignKey
ALTER TABLE "MaterialLink" ADD CONSTRAINT "MaterialLink_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "CourseMaterial"("id") ON DELETE CASCADE ON UPDATE CASCADE;
