-- =====================================================================
-- TOURTHAIHUB: Migration (Fixed & Enterprise Grade)
-- =====================================================================

-- CreateTable: User
CREATE TABLE `User` (
    `id`        VARCHAR(36)  NOT NULL,
    `email`     VARCHAR(255) NOT NULL,
    `password`  VARCHAR(255) NOT NULL,
    `firstName` VARCHAR(100) NOT NULL,
    `lastName`  VARCHAR(100) NOT NULL,
    `phone`     VARCHAR(20)  NULL,
    `role`      ENUM('CUSTOMER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
    `createdAt` DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3)  NOT NULL,
    `deletedAt` DATETIME(3)  NULL,

    UNIQUE INDEX `User_email_key`(`email`),
    INDEX `User_deletedAt_idx`(`deletedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: Tour
CREATE TABLE `Tour` (
    `id`          VARCHAR(36)    NOT NULL,
    `name`        VARCHAR(255)   NOT NULL,
    `description` TEXT           NOT NULL,
    `price`       DECIMAL(12, 2) NOT NULL,         -- แก้จาก DECIMAL(65,30) ที่ไม่มีความหมาย
    `duration`    VARCHAR(100)   NOT NULL,          -- แก้จาก INTEGER เป็น String เช่น "3 วัน 2 คืน"
    `location`    VARCHAR(255)   NOT NULL,
    `images`      JSON           NOT NULL,          -- แก้จาก image VARCHAR เดียว → JSON array
    `highlights`  JSON           NOT NULL,
    `included`    JSON           NOT NULL,
    `excluded`    JSON           NOT NULL,
    `type`        ENUM('ONE_DAY', 'PACKAGE') NOT NULL,
    `minPeople`   INT            NOT NULL DEFAULT 1,
    `maxPeople`   INT            NOT NULL DEFAULT 50,
    `isActive`    BOOLEAN        NOT NULL DEFAULT TRUE,
    `createdAt`   DATETIME(3)    NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt`   DATETIME(3)    NOT NULL,
    `deletedAt`   DATETIME(3)    NULL,

    INDEX `Tour_type_isActive_deletedAt_idx`(`type`, `isActive`, `deletedAt`),
    PRIMARY KEY (`id`),

    CONSTRAINT `chk_tour_price_positive`   CHECK (`price` >= 0),
    CONSTRAINT `chk_tour_people_range`     CHECK (`minPeople` >= 1 AND `maxPeople` >= `minPeople`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: TourSchedule (แยกออกมาจาก Tour)
CREATE TABLE `TourSchedule` (
    `id`           VARCHAR(36)                  NOT NULL,
    `tourId`       VARCHAR(36)                  NOT NULL,
    `startDate`    DATETIME(3)                  NOT NULL,
    `endDate`      DATETIME(3)                  NULL,
    `timeSlotName` VARCHAR(100)                 NULL,
    `maxSeats`     INT                          NOT NULL,
    `bookedSeats`  INT                          NOT NULL DEFAULT 0,
    `version`      INT                          NOT NULL DEFAULT 0,
    `price`        DECIMAL(12, 2)               NULL,
    `status`       ENUM('AVAILABLE', 'CANCELLED') NOT NULL DEFAULT 'AVAILABLE',
    `createdAt`    DATETIME(3)                  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt`    DATETIME(3)                  NOT NULL,
    `deletedAt`    DATETIME(3)                  NULL,

    INDEX `TourSchedule_tourId_startDate_deletedAt_idx`(`tourId`, `startDate`, `deletedAt`),
    PRIMARY KEY (`id`),

    CONSTRAINT `chk_schedule_seats_limit`    CHECK (`bookedSeats` <= `maxSeats`),
    CONSTRAINT `chk_schedule_seats_positive` CHECK (`bookedSeats` >= 0 AND `maxSeats` > 0),
    CONSTRAINT `chk_schedule_price_positive` CHECK (`price` IS NULL OR `price` >= 0),
    CONSTRAINT `chk_schedule_version_positive` CHECK (`version` >= 0),
    CONSTRAINT `chk_schedule_date_range`     CHECK (`endDate` IS NULL OR `endDate` > `startDate`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: Promotion
CREATE TABLE `Promotion` (
    `id`            VARCHAR(36)                      NOT NULL,
    `code`          VARCHAR(50)                      NOT NULL,
    `discountType`  ENUM('PERCENTAGE', 'FIXED_AMOUNT') NOT NULL DEFAULT 'FIXED_AMOUNT',
    `discountValue` DECIMAL(12, 2)                   NOT NULL,
    `maxDiscount`   DECIMAL(12, 2)                   NULL,
    `minSpend`      DECIMAL(12, 2)                   NOT NULL DEFAULT 0,
    `startDate`     DATETIME(3)                      NOT NULL,
    `endDate`       DATETIME(3)                      NOT NULL,
    `maxUses`       INT                              NULL,
    `usedCount`     INT                              NOT NULL DEFAULT 0,
    `isActive`      BOOLEAN                          NOT NULL DEFAULT TRUE,
    `createdAt`     DATETIME(3)                      NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt`     DATETIME(3)                      NOT NULL,
    `deletedAt`     DATETIME(3)                      NULL,

    UNIQUE INDEX `Promotion_code_key`(`code`),
    INDEX `Promotion_code_isActive_deletedAt_idx`(`code`, `isActive`, `deletedAt`),
    INDEX `Promotion_startDate_endDate_idx`(`startDate`, `endDate`),
    PRIMARY KEY (`id`),

    CONSTRAINT `chk_promo_uses_limit`      CHECK (`maxUses` IS NULL OR `usedCount` <= `maxUses`),
    CONSTRAINT `chk_promo_values_positive` CHECK (`usedCount` >= 0 AND `discountValue` >= 0 AND `minSpend` >= 0),
    CONSTRAINT `chk_promo_date_range`      CHECK (`endDate` > `startDate`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: Booking
CREATE TABLE `Booking` (
    `id`               VARCHAR(36)  NOT NULL,
    `bookingCode`      VARCHAR(50)  NOT NULL,
    `idempotencyKey`   VARCHAR(100) NOT NULL,
    `userId`           VARCHAR(36)  NOT NULL,
    `scheduleId`       VARCHAR(36)  NOT NULL,
    `promotionId`      VARCHAR(36)  NULL,
    `totalPeople`      INT          NOT NULL,
    `totalPrice`       DECIMAL(12, 2) NOT NULL,
    `discountAmount`   DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `netPrice`         DECIMAL(12, 2) NOT NULL,
    `contactName`      VARCHAR(255) NOT NULL,
    `contactPhone`     VARCHAR(20)  NOT NULL,
    `contactEmail`     VARCHAR(255) NOT NULL,
    `specialRequest`   VARCHAR(500) NULL,
    `status`           ENUM('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
    `paymentStatus`    ENUM('UNPAID', 'PENDING_VERIFICATION', 'PAID', 'REFUNDED') NOT NULL DEFAULT 'UNPAID',
    `paymentSlipKey`   VARCHAR(500) NULL,
    `updatedByAdminId` VARCHAR(36)  NULL,
    `version`          INT          NOT NULL DEFAULT 0,
    `bookedAt`         DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `confirmedAt`      DATETIME(3)  NULL,
    `cancelledAt`      DATETIME(3)  NULL,
    `createdAt`        DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt`        DATETIME(3)  NOT NULL,

    UNIQUE INDEX `Booking_bookingCode_key`(`bookingCode`),
    UNIQUE INDEX `Booking_userId_idempotencyKey_key`(`userId`, `idempotencyKey`),
    INDEX `Booking_userId_status_idx`(`userId`, `status`),
    INDEX `Booking_scheduleId_status_idx`(`scheduleId`, `status`),
    INDEX `Booking_paymentStatus_idx`(`paymentStatus`),
    PRIMARY KEY (`id`),

    CONSTRAINT `chk_booking_total_people`        CHECK (`totalPeople` > 0),
    CONSTRAINT `chk_booking_prices_positive`     CHECK (`totalPrice` >= 0 AND `discountAmount` >= 0 AND `netPrice` >= 0),
    CONSTRAINT `chk_booking_discount_limit`      CHECK (`discountAmount` <= `totalPrice`),
    CONSTRAINT `chk_booking_net_price_integrity` CHECK (ABS(`netPrice` - (`totalPrice` - `discountAmount`)) < 0.01)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: Allergy
CREATE TABLE `Allergy` (
    `id`          VARCHAR(36)  NOT NULL,
    `name`        VARCHAR(100) NOT NULL,
    `description` VARCHAR(255) NULL,
    `deletedAt`   DATETIME(3)  NULL,

    UNIQUE INDEX `Allergy_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: BookingAttendee
CREATE TABLE `BookingAttendee` (
    `id`        VARCHAR(36) NOT NULL,
    `bookingId` VARCHAR(36) NOT NULL,
    `firstName` VARCHAR(100) NOT NULL,
    `lastName`  VARCHAR(100) NOT NULL,
    `gender`    ENUM('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY') NOT NULL,
    `allergyId` VARCHAR(36) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `BookingAttendee_bookingId_firstName_lastName_key`(`bookingId`, `firstName`, `lastName`),
    INDEX `BookingAttendee_bookingId_idx`(`bookingId`),
    INDEX `BookingAttendee_allergyId_idx`(`allergyId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: AuditLog
CREATE TABLE `AuditLog` (
    `id`         VARCHAR(36)  NOT NULL,
    `actorId`    VARCHAR(36)  NULL,
    `entityType` VARCHAR(50)  NOT NULL,
    `entityId`   VARCHAR(36)  NOT NULL,
    `action`     VARCHAR(50)  NOT NULL,
    `beforeData` JSON         NULL,
    `afterData`  JSON         NULL,
    `createdAt`  DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `AuditLog_entityType_entityId_idx`(`entityType`, `entityId`),
    INDEX `AuditLog_actorId_idx`(`actorId`),
    INDEX `AuditLog_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: PromotionEvent
CREATE TABLE `PromotionEvent` (
    `id`          VARCHAR(36) NOT NULL,
    `promotionId` VARCHAR(36) NOT NULL,
    `eventType`   ENUM('APPLIED_SUCCESS', 'APPLIED_FAILED', 'CONVERTED') NOT NULL,
    `sessionId`   VARCHAR(255) NULL,
    `createdAt`   DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `PromotionEvent_promotionId_eventType_idx`(`promotionId`, `eventType`),
    INDEX `PromotionEvent_createdAt_idx`(`createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- =====================================================================
-- Foreign Keys
-- =====================================================================

ALTER TABLE `TourSchedule`
    ADD CONSTRAINT `TourSchedule_tourId_fkey`
    FOREIGN KEY (`tourId`) REFERENCES `Tour`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `Booking`
    ADD CONSTRAINT `Booking_userId_fkey`
    FOREIGN KEY (`userId`) REFERENCES `User`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `Booking`
    ADD CONSTRAINT `Booking_scheduleId_fkey`
    FOREIGN KEY (`scheduleId`) REFERENCES `TourSchedule`(`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE `Booking`
    ADD CONSTRAINT `Booking_promotionId_fkey`
    FOREIGN KEY (`promotionId`) REFERENCES `Promotion`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `Booking`
    ADD CONSTRAINT `Booking_updatedByAdminId_fkey`
    FOREIGN KEY (`updatedByAdminId`) REFERENCES `User`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `BookingAttendee`
    ADD CONSTRAINT `BookingAttendee_bookingId_fkey`
    FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `BookingAttendee`
    ADD CONSTRAINT `BookingAttendee_allergyId_fkey`
    FOREIGN KEY (`allergyId`) REFERENCES `Allergy`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `AuditLog`
    ADD CONSTRAINT `AuditLog_actorId_fkey`
    FOREIGN KEY (`actorId`) REFERENCES `User`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `PromotionEvent`
    ADD CONSTRAINT `PromotionEvent_promotionId_fkey`
    FOREIGN KEY (`promotionId`) REFERENCES `Promotion`(`id`)
    ON DELETE CASCADE ON UPDATE CASCADE;