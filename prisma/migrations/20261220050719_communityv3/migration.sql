/*
  Warnings:

  - A unique constraint covering the columns `[builtInId]` on the table `CommunityAnimation` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "CommunityAnimation" ADD COLUMN     "builtInId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "CommunityAnimation_builtInId_key" ON "CommunityAnimation"("builtInId");
