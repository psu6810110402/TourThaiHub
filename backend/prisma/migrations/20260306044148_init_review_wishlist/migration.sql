/*
  Warnings:

  - The values [REFUNDED] on the enum `Booking_paymentStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `Booking` MODIFY `paymentStatus` ENUM('UNPAID', 'PAID', 'PENDING_VERIFICATION', 'REJECTED') NOT NULL DEFAULT 'UNPAID';

-- AlterTable
ALTER TABLE `Tour` ADD COLUMN `category` ENUM('NATURE', 'HISTORICAL', 'CULTURE', 'CULTURAL', 'ADVENTURE', 'RELAXING', 'RELAXATION', 'FOOD', 'NIGHTLIFE', 'SHOPPING', 'OTHER') NOT NULL DEFAULT 'OTHER',
    ADD COLUMN `province` VARCHAR(100) NULL,
    ADD COLUMN `region` ENUM('CENTRAL', 'NORTH', 'NORTHEAST', 'SOUTH') NULL;

-- AlterTable
ALTER TABLE `TourSchedule` ADD COLUMN `endTime` VARCHAR(10) NULL,
    ADD COLUMN `startTime` VARCHAR(10) NULL;

-- AlterTable
ALTER TABLE `User` ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE `Review` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `tourId` VARCHAR(36) NOT NULL,
    `rating` INTEGER NOT NULL DEFAULT 5,
    `message` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    INDEX `Review_tourId_idx`(`tourId`),
    INDEX `Review_userId_idx`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Wishlist` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(36) NOT NULL,
    `tourId` VARCHAR(36) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Wishlist_userId_idx`(`userId`),
    INDEX `Wishlist_tourId_idx`(`tourId`),
    UNIQUE INDEX `Wishlist_userId_tourId_key`(`userId`, `tourId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `Tour_category_idx` ON `Tour`(`category`);

-- CreateIndex
CREATE INDEX `Tour_province_idx` ON `Tour`(`province`);

-- CreateIndex
CREATE INDEX `Tour_region_idx` ON `Tour`(`region`);

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Review` ADD CONSTRAINT `Review_tourId_fkey` FOREIGN KEY (`tourId`) REFERENCES `Tour`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Wishlist` ADD CONSTRAINT `Wishlist_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Wishlist` ADD CONSTRAINT `Wishlist_tourId_fkey` FOREIGN KEY (`tourId`) REFERENCES `Tour`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
