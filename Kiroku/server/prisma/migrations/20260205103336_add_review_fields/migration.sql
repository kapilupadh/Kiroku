-- AlterTable
ALTER TABLE "UserLibrary" ADD COLUMN     "is_public" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "review" TEXT;
