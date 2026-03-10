-- =====================================================================
-- TOURTHAIHUB: COMPLETE ENTERPRISE DATABASE SCHEMA
-- MySQL 8.0+ | Prisma Compatible
-- Version: Final (รวมทุก fix จากการ review ทั้งหมด)
-- =====================================================================

SET FOREIGN_KEY_CHECKS = 0;
SET sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO';

-- =====================================================================
-- SECTION 1: TABLES
-- =====================================================================

-- Drop existing tables created by init migration to prevent conflicts
DROP TABLE IF EXISTS `Booking`;
DROP TABLE IF EXISTS `Tour`;
DROP TABLE IF EXISTS `User`;

-- 1. User
CREATE TABLE `User` (
    `id`        VARCHAR(36)                NOT NULL,
    `email`     VARCHAR(255)               NOT NULL,
    `password`  VARCHAR(255)               NOT NULL,  -- เก็บ bcrypt hash เท่านั้น
    `firstName` VARCHAR(100)               NOT NULL,
    `lastName`  VARCHAR(100)               NOT NULL,
    `phone`     VARCHAR(20)                NULL,
    `role`      ENUM('CUSTOMER','ADMIN')   NOT NULL DEFAULT 'CUSTOMER',
    `createdAt` DATETIME(3)                NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3)                NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    `deletedAt` DATETIME(3)                NULL,

    PRIMARY KEY (`id`),
    UNIQUE  INDEX `User_email_key`      (`email`),
    INDEX         `User_deletedAt_idx`  (`deletedAt`),

    -- email format validation
    CONSTRAINT `chk_user_email_format`
        CHECK (`email` REGEXP '^[^@]+@[^@]+\\.[^@]+$')
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


-- 2. Tour
CREATE TABLE `Tour` (
    `id`          VARCHAR(36)              NOT NULL,
    `name`        VARCHAR(255)             NOT NULL,
    `description` TEXT                     NOT NULL,
    `price`       DECIMAL(12, 2)           NOT NULL,   -- ราคาตั้งต้น (override ได้ที่ Schedule)
    `duration`    VARCHAR(100)             NOT NULL,   -- เช่น "3 วัน 2 คืน"
    `location`    VARCHAR(255)             NOT NULL,
    `images`      JSON                     NOT NULL,   -- ["url1","url2"]
    `highlights`  JSON                     NOT NULL,   -- ["ชมพระอาทิตย์ตก",...]
    `included`    JSON                     NOT NULL,
    `excluded`    JSON                     NOT NULL,
    `type`        ENUM('ONE_DAY','PACKAGE') NOT NULL,
    `minPeople`   INT                      NOT NULL DEFAULT 1,
    `maxPeople`   INT                      NOT NULL DEFAULT 50,
    `isActive`    BOOLEAN                  NOT NULL DEFAULT TRUE,
    `createdAt`   DATETIME(3)              NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt`   DATETIME(3)              NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    `deletedAt`   DATETIME(3)              NULL,

    PRIMARY KEY (`id`),
    INDEX `Tour_type_isActive_deletedAt_idx` (`type`, `isActive`, `deletedAt`),

    CONSTRAINT `chk_tour_price_positive`
        CHECK (`price` >= 0),
    CONSTRAINT `chk_tour_people_range`
        CHECK (`minPeople` >= 1 AND `maxPeople` >= `minPeople`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


-- 3. TourSchedule
CREATE TABLE `TourSchedule` (
    `id`           VARCHAR(36)               NOT NULL,
    `tourId`       VARCHAR(36)               NOT NULL,
    `startDate`    DATETIME(3)               NOT NULL,
    `endDate`      DATETIME(3)               NULL,
    `timeSlotName` VARCHAR(100)              NULL,       -- เช่น "รอบเช้า 08:00"
    `maxSeats`     INT                       NOT NULL,
    `bookedSeats`  INT                       NOT NULL DEFAULT 0,
    `version`      INT                       NOT NULL DEFAULT 0,  -- Optimistic Locking
    `price`        DECIMAL(12, 2)            NULL,       -- NULL = ใช้ราคาจาก Tour
    `status`       ENUM('AVAILABLE','CANCELLED') NOT NULL DEFAULT 'AVAILABLE',
    `createdAt`    DATETIME(3)               NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt`    DATETIME(3)               NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    `deletedAt`    DATETIME(3)               NULL,

    PRIMARY KEY (`id`),
    INDEX `TourSchedule_tourId_startDate_deletedAt_idx` (`tourId`, `startDate`, `deletedAt`),
    INDEX `TourSchedule_startDate_idx` (`startDate`),  -- dashboard analytics

    CONSTRAINT `chk_schedule_seats_limit`
        CHECK (`bookedSeats` <= `maxSeats`),
    CONSTRAINT `chk_schedule_seats_positive`
        CHECK (`bookedSeats` >= 0 AND `maxSeats` > 0),
    CONSTRAINT `chk_schedule_price_positive`
        CHECK (`price` IS NULL OR `price` >= 0),
    CONSTRAINT `chk_schedule_version_positive`
        CHECK (`version` >= 0),
    CONSTRAINT `chk_schedule_date_range`
        CHECK (`endDate` IS NULL OR `endDate` > `startDate`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


-- 4. Allergy (Master Data)
CREATE TABLE `Allergy` (
    `id`          VARCHAR(36)   NOT NULL,
    `name`        VARCHAR(100)  NOT NULL,
    `description` VARCHAR(255)  NULL,
    `deletedAt`   DATETIME(3)   NULL,   -- Soft Delete (ซ่อนไม่ให้เลือก แต่ข้อมูลเก่าไม่หาย)

    PRIMARY KEY (`id`),
    UNIQUE INDEX `Allergy_name_key` (`name`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


-- 5. Promotion
CREATE TABLE `Promotion` (
    `id`            VARCHAR(36)                         NOT NULL,
    `code`          VARCHAR(50)                         NOT NULL,
    `discountType`  ENUM('PERCENTAGE','FIXED_AMOUNT')   NOT NULL DEFAULT 'FIXED_AMOUNT',
    `discountValue` DECIMAL(12, 2)                      NOT NULL,
    `maxDiscount`   DECIMAL(12, 2)                      NULL,    -- cap สำหรับ PERCENTAGE
    `minSpend`      DECIMAL(12, 2)                      NOT NULL DEFAULT 0,
    `startDate`     DATETIME(3)                         NOT NULL,
    `endDate`       DATETIME(3)                         NOT NULL,
    `maxUses`       INT                                 NULL,    -- NULL = ไม่จำกัด
    `usedCount`     INT                                 NOT NULL DEFAULT 0,
    `isActive`      BOOLEAN                             NOT NULL DEFAULT TRUE,
    `createdAt`     DATETIME(3)                         NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt`     DATETIME(3)                         NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    `deletedAt`     DATETIME(3)                         NULL,

    PRIMARY KEY (`id`),
    UNIQUE INDEX `Promotion_code_key`                       (`code`),
    INDEX         `Promotion_code_isActive_deletedAt_idx`   (`code`, `isActive`, `deletedAt`),
    INDEX         `Promotion_startDate_endDate_idx`         (`startDate`, `endDate`),

    CONSTRAINT `chk_promo_uses_limit`
        CHECK (`maxUses` IS NULL OR `usedCount` <= `maxUses`),
    CONSTRAINT `chk_promo_values_positive`
        CHECK (`usedCount` >= 0 AND `discountValue` >= 0 AND `minSpend` >= 0),
    CONSTRAINT `chk_promo_date_range`
        CHECK (`endDate` > `startDate`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


-- 6. Booking
CREATE TABLE `Booking` (
    `id`               VARCHAR(36)   NOT NULL,
    `bookingCode`      VARCHAR(50)   NOT NULL,   -- NanoID gen โดย Backend
    `idempotencyKey`   VARCHAR(100)  NOT NULL,   -- Client gen UUID ก่อน submit ทุกครั้ง

    `userId`           VARCHAR(36)   NOT NULL,
    `scheduleId`       VARCHAR(36)   NOT NULL,
    `promotionId`      VARCHAR(36)   NULL,

    `totalPeople`      INT           NOT NULL,

    -- Financial (คำนวณทั้งหมดที่ Backend ห้าม trust Client)
    `totalPrice`              DECIMAL(12, 2)  NOT NULL,
    `discountAmount`          DECIMAL(12, 2)  NOT NULL DEFAULT 0,
    `netPrice`                DECIMAL(12, 2)  NOT NULL,
    `currency`                CHAR(3)         NOT NULL DEFAULT 'THB',

    -- Financial Snapshot (กันราคาเปลี่ยนย้อนหลัง)
    `pricePerPersonSnapshot`  DECIMAL(12, 2)  NOT NULL,   -- ราคา ณ เวลาที่จอง
    `tourNameSnapshot`        VARCHAR(255)    NOT NULL,   -- ชื่อทัวร์ ณ เวลาที่จอง
    `scheduleDateSnapshot`    DATETIME(3)     NOT NULL,   -- วันที่รอบ ณ เวลาที่จอง

    -- Contact
    `contactName`      VARCHAR(255)  NOT NULL,
    `contactPhone`     VARCHAR(20)   NOT NULL,
    `contactEmail`     VARCHAR(255)  NOT NULL,
    `specialRequest`   VARCHAR(500)  NULL,

    -- Status
    `status`           ENUM('PENDING','CONFIRMED','CANCELLED','COMPLETED')        NOT NULL DEFAULT 'PENDING',
    `paymentStatus`    ENUM('UNPAID','PENDING_VERIFICATION','PAID','REFUNDED')    NOT NULL DEFAULT 'UNPAID',

    -- Payment Verification
    `paymentSlipKey`       VARCHAR(500)  NULL,           -- S3 Key (ไม่ใช่ Full URL)
    `paymentUploadedAt`    DATETIME(3)   NULL,
    `paymentVerifiedAt`    DATETIME(3)   NULL,
    `paymentVerifiedBy`    VARCHAR(36)   NULL,           -- FK → User (admin)
    `paymentRejectedReason` VARCHAR(255) NULL,

    -- Audit
    `updatedByAdminId` VARCHAR(36)   NULL,
    `version`          INT           NOT NULL DEFAULT 0,  -- Optimistic Locking (กัน double approve/reject)

    `bookedAt`         DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `confirmedAt`      DATETIME(3)   NULL,
    `cancelledAt`      DATETIME(3)   NULL,
    `createdAt`        DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt`        DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`),
    UNIQUE INDEX `Booking_bookingCode_key`           (`bookingCode`),
    UNIQUE INDEX `Booking_userId_idempotencyKey_key` (`userId`, `idempotencyKey`),
    INDEX         `Booking_userId_status_idx`        (`userId`, `status`),
    INDEX         `Booking_scheduleId_status_idx`    (`scheduleId`, `status`),
    INDEX         `Booking_paymentStatus_idx`        (`paymentStatus`),
    INDEX         `Booking_createdAt_idx`            (`createdAt`),      -- dashboard analytics
    INDEX         `Booking_confirmedAt_idx`          (`confirmedAt`),

    CONSTRAINT `chk_booking_total_people`
        CHECK (`totalPeople` > 0),
    CONSTRAINT `chk_booking_prices_positive`
        CHECK (`totalPrice` >= 0 AND `discountAmount` >= 0 AND `netPrice` >= 0),
    CONSTRAINT `chk_booking_discount_limit`
        CHECK (`discountAmount` <= `totalPrice`),
    CONSTRAINT `chk_booking_net_price_integrity`
        CHECK (ABS(`netPrice` - (`totalPrice` - `discountAmount`)) < 0.01),
    CONSTRAINT `chk_booking_version_positive`
        CHECK (`version` >= 0)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


-- 7. BookingAttendee
CREATE TABLE `BookingAttendee` (
    `id`          VARCHAR(36)  NOT NULL,
    `bookingId`   VARCHAR(36)  NOT NULL,
    `firstName`   VARCHAR(100) NOT NULL,
    `lastName`    VARCHAR(100) NOT NULL,
    `gender`      ENUM('MALE','FEMALE','OTHER','PREFER_NOT_TO_SAY') NOT NULL,
    `dateOfBirth` DATE         NULL,    -- เพิ่มเพื่อ identity (ชื่อซ้ำกันได้ถ้า DOB ต่างกัน)
    `allergyId`   VARCHAR(36)  NULL,    -- NULL = ไม่มีอาการแพ้
    `createdAt`   DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`),
    INDEX `BookingAttendee_bookingId_idx`  (`bookingId`),
    INDEX `BookingAttendee_allergyId_idx` (`allergyId`)
    -- หมายเหตุ: ลบ UNIQUE(bookingId, firstName, lastName) ออก
    -- เพราะชื่อคนจริงๆ ซ้ำกันได้ ใช้ dateOfBirth ช่วย identify แทน
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


-- 8. BookingStatusHistory (ประวัติสถานะบิลทุก step)
CREATE TABLE `BookingStatusHistory` (
    `id`        VARCHAR(36)  NOT NULL,
    `bookingId` VARCHAR(36)  NOT NULL,
    `status`    VARCHAR(50)  NOT NULL,
    `changedBy` VARCHAR(36)  NULL,      -- NULL = System (Cron)
    `note`      VARCHAR(255) NULL,
    `createdAt` DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`),
    INDEX `BookingStatusHistory_bookingId_idx` (`bookingId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


-- 9. Refund (บัญชีคืนเงิน แยกจาก Booking)
CREATE TABLE `Refund` (
    `id`             VARCHAR(36)   NOT NULL,
    `bookingId`      VARCHAR(36)   NOT NULL,
    `amount`         DECIMAL(12,2) NOT NULL,
    `currency`       CHAR(3)       NOT NULL DEFAULT 'THB',
    `reason`         VARCHAR(255)  NULL,
    `method`         VARCHAR(50)   NOT NULL,   -- เช่น "BANK_TRANSFER", "PROMPTPAY"
    `transactionRef` VARCHAR(255)  NULL,        -- เลขอ้างอิงจากธนาคาร
    `processedBy`    VARCHAR(36)   NULL,        -- admin ที่ทำ refund
    `processedAt`    DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt`      DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`),
    INDEX `Refund_bookingId_idx` (`bookingId`),

    CONSTRAINT `chk_refund_amount_positive`
        CHECK (`amount` > 0)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


-- 10. AuditLog (Immutable — enforce ด้วย Trigger)
CREATE TABLE `AuditLog` (
    `id`         VARCHAR(36)   NOT NULL,
    `actorId`    VARCHAR(36)   NULL,       -- NULL = System
    `entityType` VARCHAR(50)   NOT NULL,   -- "Booking", "TourSchedule", ...
    `entityId`   VARCHAR(36)   NOT NULL,
    `action`     VARCHAR(50)   NOT NULL,   -- "APPROVE_PAYMENT", "EXPORT_MANIFEST", ...
    `beforeData` JSON          NULL,       -- PII ต้อง Mask ก่อน save (ดู note)
    `afterData`  JSON          NULL,       -- PII ต้อง Mask ก่อน save
    `ipAddress`  VARCHAR(45)   NULL,       -- IPv4/IPv6
    `createdAt`  DATETIME(3)   NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`),
    INDEX `AuditLog_entityType_entityId_idx` (`entityType`, `entityId`),
    INDEX `AuditLog_actorId_idx`             (`actorId`),
    INDEX `AuditLog_createdAt_idx`           (`createdAt`)
    -- หมายเหตุ: ไม่มี updatedAt โดยตั้งใจ (append-only)
    -- Immutability enforce ด้วย Trigger ใน SECTION 3
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


-- 11. PromotionEvent (Marketing Analytics แยกจาก AuditLog)
CREATE TABLE `PromotionEvent` (
    `id`          VARCHAR(36)                                     NOT NULL,
    `promotionId` VARCHAR(36)                                     NOT NULL,
    `eventType`   ENUM('APPLIED_SUCCESS','APPLIED_FAILED','CONVERTED') NOT NULL,
    `sessionId`   VARCHAR(255)                                    NULL,  -- anonymous tracking
    `createdAt`   DATETIME(3)                                     NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`),
    INDEX `PromotionEvent_promotionId_eventType_idx` (`promotionId`, `eventType`),
    INDEX `PromotionEvent_createdAt_idx`             (`createdAt`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;


-- =====================================================================
-- SECTION 2: FOREIGN KEYS
-- =====================================================================

ALTER TABLE `TourSchedule`
    ADD CONSTRAINT `TourSchedule_tourId_fkey`
        FOREIGN KEY (`tourId`) REFERENCES `Tour`(`id`)
        ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `Booking`
    ADD CONSTRAINT `Booking_userId_fkey`
        FOREIGN KEY (`userId`) REFERENCES `User`(`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    ADD CONSTRAINT `Booking_scheduleId_fkey`
        FOREIGN KEY (`scheduleId`) REFERENCES `TourSchedule`(`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    ADD CONSTRAINT `Booking_promotionId_fkey`
        FOREIGN KEY (`promotionId`) REFERENCES `Promotion`(`id`)
        ON DELETE SET NULL ON UPDATE CASCADE,
    ADD CONSTRAINT `Booking_updatedByAdminId_fkey`
        FOREIGN KEY (`updatedByAdminId`) REFERENCES `User`(`id`)
        ON DELETE SET NULL ON UPDATE CASCADE,
    ADD CONSTRAINT `Booking_paymentVerifiedBy_fkey`
        FOREIGN KEY (`paymentVerifiedBy`) REFERENCES `User`(`id`)
        ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `BookingAttendee`
    ADD CONSTRAINT `BookingAttendee_bookingId_fkey`
        FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT `BookingAttendee_allergyId_fkey`
        FOREIGN KEY (`allergyId`) REFERENCES `Allergy`(`id`)
        ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `BookingStatusHistory`
    ADD CONSTRAINT `BookingStatusHistory_bookingId_fkey`
        FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT `BookingStatusHistory_changedBy_fkey`
        FOREIGN KEY (`changedBy`) REFERENCES `User`(`id`)
        ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `Refund`
    ADD CONSTRAINT `Refund_bookingId_fkey`
        FOREIGN KEY (`bookingId`) REFERENCES `Booking`(`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    ADD CONSTRAINT `Refund_processedBy_fkey`
        FOREIGN KEY (`processedBy`) REFERENCES `User`(`id`)
        ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `AuditLog`
    ADD CONSTRAINT `AuditLog_actorId_fkey`
        FOREIGN KEY (`actorId`) REFERENCES `User`(`id`)
        ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `PromotionEvent`
    ADD CONSTRAINT `PromotionEvent_promotionId_fkey`
        FOREIGN KEY (`promotionId`) REFERENCES `Promotion`(`id`)
        ON DELETE CASCADE ON UPDATE CASCADE;

SET FOREIGN_KEY_CHECKS = 1;


-- =====================================================================
-- SECTION 3: STORED PROCEDURES (Atomic Operations)
-- =====================================================================

-- SP: จองที่นั่ง (Atomic + Optimistic Locking)
-- ป้องกัน Oversell แม้มี concurrent requests
CREATE PROCEDURE `sp_reserve_seats`(
    IN p_schedule_id VARCHAR(36),
    IN p_seats       INT,
    IN p_version     INT
)
BEGIN
    UPDATE `TourSchedule`
    SET
        `bookedSeats` = `bookedSeats` + p_seats,
        `version`     = `version` + 1
    WHERE `id`          = p_schedule_id
      AND `version`     = p_version
      AND `status`      = 'AVAILABLE'
      AND `deletedAt`   IS NULL
      AND `bookedSeats` + p_seats <= `maxSeats`;

    IF ROW_COUNT() = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'ERR_NO_SEATS: ที่นั่งเต็มหรือข้อมูลรอบทัวร์เปลี่ยนแปลง';
    END IF;
END;


-- SP: คืนที่นั่ง (Atomic + Optimistic Locking)
-- ใช้ตอน Reject สลิป หรือ Cancel Booking
CREATE PROCEDURE `sp_release_seats`(
    IN p_schedule_id VARCHAR(36),
    IN p_seats       INT
)
BEGIN
    UPDATE `TourSchedule`
    SET
        `bookedSeats` = `bookedSeats` - p_seats,
        `version`     = `version` + 1
    WHERE `id`                        = p_schedule_id
      AND `bookedSeats` - p_seats     >= 0;

    IF ROW_COUNT() = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'ERR_RELEASE_SEATS: ไม่สามารถคืนที่นั่งได้ (bookedSeats ติดลบ)';
    END IF;
END;


-- SP: ใช้ Promotion (Atomic กัน Race Condition)
CREATE PROCEDURE `sp_use_promotion`(
    IN p_promo_id VARCHAR(36)
)
BEGIN
    UPDATE `Promotion`
    SET `usedCount` = `usedCount` + 1
    WHERE `id`        = p_promo_id
      AND `isActive`  = TRUE
      AND `deletedAt` IS NULL
      AND `startDate` <= NOW()
      AND `endDate`   >= NOW()
      AND (`maxUses` IS NULL OR `usedCount` < `maxUses`);

    IF ROW_COUNT() = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'ERR_PROMO_UNAVAILABLE: โปรโมชันไม่สามารถใช้งานได้';
    END IF;
END;


-- SP: คืน Promotion (ตอน Cancel Booking ที่ใช้โค้ดไปแล้ว)
CREATE PROCEDURE `sp_release_promotion`(
    IN p_promo_id VARCHAR(36)
)
BEGIN
    UPDATE `Promotion`
    SET `usedCount` = `usedCount` - 1
    WHERE `id`          = p_promo_id
      AND `usedCount`   > 0;

    IF ROW_COUNT() = 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'ERR_RELEASE_PROMO: ไม่สามารถคืนสิทธิ์โปรโมชันได้';
    END IF;
END;


-- =====================================================================
-- SECTION 4: TRIGGERS
-- =====================================================================

-- Trigger: กัน Booking บน Tour หรือ Schedule ที่ถูก Soft Delete แล้ว
CREATE TRIGGER `trg_booking_validate_active`
BEFORE INSERT ON `Booking`
FOR EACH ROW
BEGIN
    IF EXISTS (
        SELECT 1
        FROM `TourSchedule` ts
        JOIN `Tour` t ON ts.`tourId` = t.`id`
        WHERE ts.`id` = NEW.`scheduleId`
          AND (ts.`deletedAt` IS NOT NULL OR t.`deletedAt` IS NOT NULL)
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'ERR_BOOKING_INVALID: ทัวร์หรือรอบที่เลือกไม่พร้อมให้จอง';
    END IF;
END;


-- Trigger: AuditLog Immutable (ห้าม UPDATE)
CREATE TRIGGER `trg_auditlog_no_update`
BEFORE UPDATE ON `AuditLog`
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'ERR_AUDITLOG_IMMUTABLE: AuditLog ไม่สามารถแก้ไขได้';
END;


-- Trigger: AuditLog Immutable (ห้าม DELETE)
CREATE TRIGGER `trg_auditlog_no_delete`
BEFORE DELETE ON `AuditLog`
FOR EACH ROW
BEGIN
    SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'ERR_AUDITLOG_IMMUTABLE: AuditLog ไม่สามารถลบได้';
END;


-- =====================================================================
-- SECTION 5: SEED DATA (Master Data ที่จำเป็น)
-- =====================================================================

INSERT INTO `Allergy` (`id`, `name`, `description`) VALUES
    (UUID(), 'ไม่มี',        'ไม่มีอาการแพ้อาหาร'),
    (UUID(), 'อาหารทะเล',    'แพ้กุ้ง หอย ปู ปลา'),
    (UUID(), 'ถั่วลิสง',     'แพ้ถั่วลิสงและผลิตภัณฑ์จากถั่ว'),
    (UUID(), 'นมและผลิตภัณฑ์', 'แพ้แลคโตส'),
    (UUID(), 'ไข่',          'แพ้ไข่ทุกประเภท'),
    (UUID(), 'กลูเตน',       'แพ้แป้งสาลี ข้าวบาร์เลย์'),
    (UUID(), 'วีแกน',        'ไม่รับประทานผลิตภัณฑ์จากสัตว์ทุกชนิด'),
    (UUID(), 'มังสวิรัติ',   'ไม่รับประทานเนื้อสัตว์'),
    (UUID(), 'อื่นๆ',        'โปรดระบุเพิ่มเติม');
