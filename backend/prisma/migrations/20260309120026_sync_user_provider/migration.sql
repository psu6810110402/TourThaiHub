/*
  Warnings:

  - A unique constraint covering the columns `[googleId]` on the table `User` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE `User` ADD COLUMN `avatar` TEXT NULL,
    ADD COLUMN `googleId` VARCHAR(255) NULL,
    ADD COLUMN `provider` VARCHAR(20) NOT NULL DEFAULT 'LOCAL',
    MODIFY `password` VARCHAR(255) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `User_googleId_key` ON `User`(`googleId`);
