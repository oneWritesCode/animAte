-- CreateEnum
CREATE TYPE "AnimationStatus" AS ENUM ('PENDING', 'PUBLISHED', 'REJECTED');

-- CreateEnum
CREATE TYPE "VersionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "Contributor" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "twitter" TEXT,
    "github" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Contributor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmailOtp" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "consumedAt" TIMESTAMP(3),
    "ip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmailOtp_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunityAnimation" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameKey" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "tags" TEXT[],
    "description" TEXT NOT NULL,
    "status" "AnimationStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" TEXT NOT NULL,

    CONSTRAINT "CommunityAnimation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnimationVersion" (
    "id" TEXT NOT NULL,
    "animationId" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "parentId" TEXT,
    "authorId" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "files" JSONB NOT NULL,
    "dependencies" TEXT[],
    "status" "VersionStatus" NOT NULL DEFAULT 'PENDING',
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),

    CONSTRAINT "AnimationVersion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Contributor_email_key" ON "Contributor"("email");

-- CreateIndex
CREATE INDEX "EmailOtp_email_createdAt_idx" ON "EmailOtp"("email", "createdAt");

-- CreateIndex
CREATE INDEX "EmailOtp_ip_createdAt_idx" ON "EmailOtp"("ip", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityAnimation_slug_key" ON "CommunityAnimation"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "CommunityAnimation_nameKey_key" ON "CommunityAnimation"("nameKey");

-- CreateIndex
CREATE INDEX "AnimationVersion_status_createdAt_idx" ON "AnimationVersion"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AnimationVersion_animationId_number_key" ON "AnimationVersion"("animationId", "number");

-- AddForeignKey
ALTER TABLE "CommunityAnimation" ADD CONSTRAINT "CommunityAnimation_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "Contributor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimationVersion" ADD CONSTRAINT "AnimationVersion_animationId_fkey" FOREIGN KEY ("animationId") REFERENCES "CommunityAnimation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimationVersion" ADD CONSTRAINT "AnimationVersion_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "AnimationVersion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AnimationVersion" ADD CONSTRAINT "AnimationVersion_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "Contributor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
