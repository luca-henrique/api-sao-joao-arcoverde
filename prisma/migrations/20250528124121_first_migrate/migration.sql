/*
  Warnings:

  - You are about to drop the column `date` on the `File` table. All the data in the column will be lost.
  - Added the required column `title` to the `File` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "File" DROP COLUMN "date",
ADD COLUMN     "isCover" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "title" TEXT NOT NULL;

-- AlterTable
ALTER TABLE "Gallery" ADD COLUMN     "cover" TEXT;
