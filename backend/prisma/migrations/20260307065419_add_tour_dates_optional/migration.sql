-- AlterTable
ALTER TABLE `Tour` ADD COLUMN `endDate` VARCHAR(10) NULL,
    ADD COLUMN `startDate` VARCHAR(10) NULL;

-- AlterTable
ALTER TABLE `TourSchedule` MODIFY `startDate` DATETIME(3) NULL;
