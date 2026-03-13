-- AlterTable
ALTER TABLE `Booking` ADD COLUMN `paymentExpiresAt` DATETIME(3) NULL;

-- AlterTable
ALTER TABLE `Tour` ADD COLUMN `averageRating` DECIMAL(3, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `reviewCount` INTEGER NOT NULL DEFAULT 0,
    MODIFY `type` ENUM('ONE_DAY', 'PACKAGE', 'PREMIUM') NOT NULL;

-- CreateTable
CREATE TABLE `Payment` (
    `id` VARCHAR(36) NOT NULL,
    `bookingId` VARCHAR(36) NOT NULL,
    `provider` VARCHAR(20) NOT NULL DEFAULT 'OMISE',
    `providerChargeId` VARCHAR(100) NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `currency` CHAR(3) NOT NULL DEFAULT 'THB',
    `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    `method` VARCHAR(20) NOT NULL,
    `rawResponse` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Payment_providerChargeId_key`(`providerChargeId`),
    INDEX `Payment_bookingId_idx`(`bookingId`),
    INDEX `Payment_providerChargeId_idx`(`providerChargeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `NotificationLog` (
    `id` VARCHAR(36) NOT NULL,
    `type` VARCHAR(50) NOT NULL,
    `entityId` VARCHAR(36) NOT NULL,
    `entityType` VARCHAR(50) NOT NULL,
    `idempotencyKey` VARCHAR(100) NOT NULL,
    `recipient` VARCHAR(100) NOT NULL,
    `payload` JSON NOT NULL,
    `message` LONGTEXT NULL,
    `telegramMsgId` VARCHAR(50) NULL,
    `status` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    `attempts` INTEGER NOT NULL DEFAULT 0,
    `maxAttempts` INTEGER NOT NULL DEFAULT 5,
    `errorCode` VARCHAR(20) NULL,
    `errorMessage` TEXT NULL,
    `errorTrace` LONGTEXT NULL,
    `processingTimeMs` INTEGER NULL,
    `triggerSource` VARCHAR(50) NULL,
    `sentAt` DATETIME(3) NULL,
    `failedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `NotificationLog_idempotencyKey_key`(`idempotencyKey`),
    INDEX `NotificationLog_status_idx`(`status`),
    INDEX `NotificationLog_createdAt_idx`(`createdAt`),
    UNIQUE INDEX `NotificationLog_entityId_entityType_type_key`(`entityId`, `entityType`, `type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `NotificationLogDLQ` (
    `id` VARCHAR(191) NOT NULL,
    `notificationLogId` VARCHAR(191) NULL,
    `originalJobData` JSON NOT NULL,
    `error` TEXT NOT NULL,
    `attempts` INTEGER NOT NULL,
    `failedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `NotificationLogDLQ_failedAt_idx`(`failedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `Booking_status_paymentExpiresAt_idx` ON `Booking`(`status`, `paymentExpiresAt`);

-- CreateIndex
CREATE INDEX `Tour_averageRating_idx` ON `Tour`(`averageRating`);

-- CreateIndex
CREATE INDEX `Tour_reviewCount_idx` ON `Tour`(`reviewCount`);

-- AddForeignKey
ALTER TABLE `Payment` ADD CONSTRAINT `Payment_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
