/*
  Warnings:

  - You are about to drop the column `tourId` on the `Booking` table. All the data in the column will be lost.
  - You are about to drop the column `endDate` on the `Tour` table. All the data in the column will be lost.
  - You are about to drop the column `image` on the `Tour` table. All the data in the column will be lost.
  - You are about to drop the column `startDate` on the `Tour` table. All the data in the column will be lost.
  - You are about to drop the column `title` on the `Tour` table. All the data in the column will be lost.
  - You are about to alter the column `price` on the `Tour` table. The data in that column could be lost. The data in that column will be cast from `Decimal(65,30)` to `Decimal(12,2)`.
  - You are about to drop the column `name` on the `User` table. All the data in the column will be lost.
  - You are about to alter the column `role` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(1))` to `Enum(EnumId(0))`.
  - A unique constraint covering the columns `[bookingCode]` on the table `Booking` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userId,idempotencyKey]` on the table `Booking` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `bookingCode` to the `Booking` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contactEmail` to the `Booking` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contactName` to the `Booking` table without a default value. This is not possible if the table is not empty.
  - Added the required column `contactPhone` to the `Booking` table without a default value. This is not possible if the table is not empty.
  - Added the required column `idempotencyKey` to the `Booking` table without a default value. This is not possible if the table is not empty.
  - Added the required column `netPrice` to the `Booking` table without a default value. This is not possible if the table is not empty.
  - Added the required column `scheduleId` to the `Booking` table without a default value. This is not possible if the table is not empty.
  - Added the required column `totalPeople` to the `Booking` table without a default value. This is not possible if the table is not empty.
  - Added the required column `totalPrice` to the `Booking` table without a default value. This is not possible if the table is not empty.
  - Added the required column `excluded` to the `Tour` table without a default value. This is not possible if the table is not empty.
  - Added the required column `highlights` to the `Tour` table without a default value. This is not possible if the table is not empty.
  - Added the required column `images` to the `Tour` table without a default value. This is not possible if the table is not empty.
  - Added the required column `included` to the `Tour` table without a default value. This is not possible if the table is not empty.
  - Added the required column `name` to the `Tour` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `Tour` table without a default value. This is not possible if the table is not empty.
  - Added the required column `firstName` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `lastName` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `Booking` DROP FOREIGN KEY `Booking_tourId_fkey`;

-- AlterTable
ALTER TABLE `Booking` DROP COLUMN `tourId`,
    ADD COLUMN `bookedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `bookingCode` VARCHAR(50) NOT NULL,
    ADD COLUMN `cancelledAt` DATETIME(3) NULL,
    ADD COLUMN `confirmedAt` DATETIME(3) NULL,
    ADD COLUMN `contactEmail` VARCHAR(255) NOT NULL,
    ADD COLUMN `contactName` VARCHAR(255) NOT NULL,
    ADD COLUMN `contactPhone` VARCHAR(20) NOT NULL,
    ADD COLUMN `discountAmount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `idempotencyKey` VARCHAR(100) NOT NULL,
    ADD COLUMN `netPrice` DECIMAL(12, 2) NOT NULL,
    ADD COLUMN `paymentSlipKey` VARCHAR(500) NULL,
    ADD COLUMN `paymentStatus` ENUM('UNPAID', 'PENDING_VERIFICATION', 'PAID', 'REFUNDED') NOT NULL DEFAULT 'UNPAID',
    ADD COLUMN `promotionId` VARCHAR(191) NULL,
    ADD COLUMN `scheduleId` VARCHAR(191) NOT NULL,
    ADD COLUMN `specialRequest` VARCHAR(500) NULL,
    ADD COLUMN `totalPeople` INTEGER NOT NULL,
    ADD COLUMN `totalPrice` DECIMAL(12, 2) NOT NULL,
    ADD COLUMN `updatedByAdminId` VARCHAR(191) NULL,
    MODIFY `status` ENUM('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED') NOT NULL DEFAULT 'PENDING';

-- AlterTable
ALTER TABLE `Tour` DROP COLUMN `endDate`,
    DROP COLUMN `image`,
    DROP COLUMN `startDate`,
    DROP COLUMN `title`,
    ADD COLUMN `deletedAt` DATETIME(3) NULL,
    ADD COLUMN `excluded` JSON NOT NULL,
    ADD COLUMN `highlights` JSON NOT NULL,
    ADD COLUMN `images` JSON NOT NULL,
    ADD COLUMN `included` JSON NOT NULL,
    ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `maxPeople` INTEGER NOT NULL DEFAULT 50,
    ADD COLUMN `minPeople` INTEGER NOT NULL DEFAULT 1,
    ADD COLUMN `name` VARCHAR(255) NOT NULL,
    ADD COLUMN `type` ENUM('ONE_DAY', 'PACKAGE') NOT NULL,
    MODIFY `description` TEXT NOT NULL,
    MODIFY `price` DECIMAL(12, 2) NOT NULL,
    MODIFY `duration` VARCHAR(100) NOT NULL,
    MODIFY `location` VARCHAR(255) NOT NULL;

-- AlterTable
ALTER TABLE `User` DROP COLUMN `name`,
    ADD COLUMN `deletedAt` DATETIME(3) NULL,
    ADD COLUMN `firstName` VARCHAR(100) NOT NULL,
    ADD COLUMN `lastName` VARCHAR(100) NOT NULL,
    ADD COLUMN `phone` VARCHAR(20) NULL,
    MODIFY `email` VARCHAR(255) NOT NULL,
    MODIFY `password` VARCHAR(255) NOT NULL,
    MODIFY `role` ENUM('CUSTOMER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER';

-- CreateTable
CREATE TABLE `TourSchedule` (
    `id` VARCHAR(191) NOT NULL,
    `tourId` VARCHAR(191) NOT NULL,
    `startDate` DATETIME(3) NOT NULL,
    `endDate` DATETIME(3) NULL,
    `timeSlotName` VARCHAR(100) NULL,
    `maxSeats` INTEGER NOT NULL,
    `bookedSeats` INTEGER NOT NULL DEFAULT 0,
    `version` INTEGER NOT NULL DEFAULT 0,
    `price` DECIMAL(12, 2) NULL,
    `status` ENUM('AVAILABLE', 'CANCELLED') NOT NULL DEFAULT 'AVAILABLE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    INDEX `TourSchedule_tourId_startDate_deletedAt_idx`(`tourId`, `startDate`, `deletedAt`),
    INDEX `TourSchedule_status_bookedSeats_idx`(`status`, `bookedSeats`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Promotion` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(50) NOT NULL,
    `discountType` ENUM('PERCENTAGE', 'FIXED_AMOUNT') NOT NULL DEFAULT 'FIXED_AMOUNT',
    `discountValue` DECIMAL(12, 2) NOT NULL,
    `maxDiscount` DECIMAL(12, 2) NULL,
    `minSpend` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `startDate` DATETIME(3) NOT NULL,
    `endDate` DATETIME(3) NOT NULL,
    `maxUses` INTEGER NULL,
    `usedCount` INTEGER NOT NULL DEFAULT 0,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,
    `deletedAt` DATETIME(3) NULL,

    UNIQUE INDEX `Promotion_code_key`(`code`),
    INDEX `Promotion_code_isActive_deletedAt_idx`(`code`, `isActive`, `deletedAt`),
    INDEX `Promotion_startDate_endDate_idx`(`startDate`, `endDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Allergy` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(255) NULL,

    UNIQUE INDEX `Allergy_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `BookingAttendee` (
    `id` VARCHAR(191) NOT NULL,
    `bookingId` VARCHAR(191) NOT NULL,
    `firstName` VARCHAR(100) NOT NULL,
    `lastName` VARCHAR(100) NOT NULL,
    `gender` ENUM('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY') NOT NULL,
    `allergyId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `BookingAttendee_bookingId_idx`(`bookingId`),
    INDEX `BookingAttendee_allergyId_idx`(`allergyId`),
    UNIQUE INDEX `BookingAttendee_bookingId_firstName_lastName_key`(`bookingId`, `firstName`, `lastName`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `AuditLog` (
    `id` VARCHAR(191) NOT NULL,
    `actorId` VARCHAR(191) NULL,
    `entityType` VARCHAR(50) NOT NULL,
    `entityId` VARCHAR(36) NOT NULL,
    `action` VARCHAR(50) NOT NULL,
    `beforeData` JSON NULL,
    `afterData` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AuditLog_entityType_entityId_idx`(`entityType`, `entityId`),
    INDEX `AuditLog_actorId_idx`(`actorId`),
    INDEX `AuditLog_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `Booking_bookingCode_key` ON `Booking`(`bookingCode`);

-- CreateIndex
CREATE INDEX `Booking_userId_status_idx` ON `Booking`(`userId`, `status`);

-- CreateIndex
CREATE INDEX `Booking_scheduleId_status_idx` ON `Booking`(`scheduleId`, `status`);

-- CreateIndex
CREATE INDEX `Booking_bookingCode_idx` ON `Booking`(`bookingCode`);

-- CreateIndex
CREATE INDEX `Booking_paymentStatus_idx` ON `Booking`(`paymentStatus`);

-- CreateIndex
CREATE UNIQUE INDEX `Booking_userId_idempotencyKey_key` ON `Booking`(`userId`, `idempotencyKey`);

-- CreateIndex
CREATE INDEX `Tour_type_isActive_deletedAt_idx` ON `Tour`(`type`, `isActive`, `deletedAt`);

-- CreateIndex
CREATE INDEX `User_email_idx` ON `User`(`email`);

-- CreateIndex
CREATE INDEX `User_deletedAt_idx` ON `User`(`deletedAt`);

-- AddForeignKey
ALTER TABLE `TourSchedule` ADD CONSTRAINT `TourSchedule_tourId_fkey` FOREIGN KEY (`tourId`) REFERENCES `Tour`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_scheduleId_fkey` FOREIGN KEY (`scheduleId`) REFERENCES `TourSchedule`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_promotionId_fkey` FOREIGN KEY (`promotionId`) REFERENCES `Promotion`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Booking` ADD CONSTRAINT `Booking_updatedByAdminId_fkey` FOREIGN KEY (`updatedByAdminId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BookingAttendee` ADD CONSTRAINT `BookingAttendee_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `BookingAttendee` ADD CONSTRAINT `BookingAttendee_allergyId_fkey` FOREIGN KEY (`allergyId`) REFERENCES `Allergy`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `AuditLog` ADD CONSTRAINT `AuditLog_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `User`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- =====================================================================
-- TOURTHAIHUB: ENTERPRISE DB-LEVEL CHECK CONSTRAINTS (FINAL)
-- =====================================================================

-- TourSchedule
ALTER TABLE `TourSchedule` ADD CONSTRAINT `chk_schedule_seats_limit`
  CHECK (`bookedSeats` <= `maxSeats`);

ALTER TABLE `TourSchedule` ADD CONSTRAINT `chk_schedule_seats_positive`
  CHECK (`bookedSeats` >= 0 AND `maxSeats` > 0);

ALTER TABLE `TourSchedule` ADD CONSTRAINT `chk_schedule_price_positive`
  CHECK (`price` IS NULL OR `price` >= 0);

ALTER TABLE `TourSchedule` ADD CONSTRAINT `chk_schedule_version_positive`
  CHECK (`version` >= 0);

ALTER TABLE `TourSchedule` ADD CONSTRAINT `chk_schedule_date_range`
  CHECK (`endDate` IS NULL OR `endDate` > `startDate`);

-- Promotion
ALTER TABLE `Promotion` ADD CONSTRAINT `chk_promo_uses_limit`
  CHECK (`maxUses` IS NULL OR `usedCount` <= `maxUses`);

ALTER TABLE `Promotion` ADD CONSTRAINT `chk_promo_values_positive`
  CHECK (`usedCount` >= 0 AND `discountValue` >= 0 AND `minSpend` >= 0);

ALTER TABLE `Promotion` ADD CONSTRAINT `chk_promo_date_range`
  CHECK (`endDate` > `startDate`);

-- Booking
ALTER TABLE `Booking` ADD CONSTRAINT `chk_booking_total_people`
  CHECK (`totalPeople` > 0);

ALTER TABLE `Booking` ADD CONSTRAINT `chk_booking_prices_positive`
  CHECK (`totalPrice` >= 0 AND `discountAmount` >= 0 AND `netPrice` >= 0);

ALTER TABLE `Booking` ADD CONSTRAINT `chk_booking_discount_limit`
  CHECK (`discountAmount` <= `totalPrice`);

ALTER TABLE `Booking` ADD CONSTRAINT `chk_booking_net_price_integrity`
  CHECK (ABS(`netPrice` - (`totalPrice` - `discountAmount`)) < 0.01);

-- Tour
ALTER TABLE `Tour` ADD CONSTRAINT `chk_tour_price_positive`
  CHECK (`price` >= 0);

ALTER TABLE `Tour` ADD CONSTRAINT `chk_tour_people_range`
  CHECK (`minPeople` >= 1 AND `maxPeople` >= `minPeople`);
