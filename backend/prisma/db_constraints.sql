-- ╔══════════════════════════════════════════════════════════════════╗
-- ║          TourThaiHub — DB-Level CHECK Constraints              ║
-- ║                                                                ║
-- ║  ✦ ป้องกันข้อมูลผิดพลาดในระดับ Database                           ║
-- ║  ✦ Idempotent — สามารถรันซ้ำได้อย่างปลอดภัย                        ║
-- ║                                                                ║
-- ║  วิธีใช้:                                                       ║
-- ║    mysql -u root -p tourthaihub < db_constraints.sql           ║
-- ║                                                                ║
-- ║  หมายเหตุ: รันหลังจาก prisma migrate deploy เสมอ                  ║
-- ╚══════════════════════════════════════════════════════════════════╝


-- ┌──────────────────────────────────────────────────────────────────┐
-- │  1) Tour — ตรวจสอบราคาและจำนวนคน                                  │
-- │                                                                  │
-- │  chk_tour_price   : ราคา >= 0                                    │
-- │  chk_tour_people  : minPeople >= 1 AND maxPeople >= minPeople    │
-- └──────────────────────────────────────────────────────────────────┘

ALTER TABLE Tour DROP CONSTRAINT IF EXISTS chk_tour_price;
ALTER TABLE Tour DROP CONSTRAINT IF EXISTS chk_tour_people;

ALTER TABLE Tour
    ADD CONSTRAINT chk_tour_price
        CHECK (price >= 0),
    ADD CONSTRAINT chk_tour_people
        CHECK (minPeople >= 1 AND maxPeople >= minPeople);


-- ┌──────────────────────────────────────────────────────────────────┐
-- │  2) TourSchedule — ความถูกต้องของที่นั่ง                            │
-- │                                                                  │
-- │  chk_schedule_seats     : bookedSeats >= 0 AND maxSeats > 0     │
-- │  chk_schedule_max_seats : bookedSeats <= maxSeats               │
-- └──────────────────────────────────────────────────────────────────┘

ALTER TABLE TourSchedule DROP CONSTRAINT IF EXISTS chk_schedule_seats;
ALTER TABLE TourSchedule DROP CONSTRAINT IF EXISTS chk_schedule_max_seats;

ALTER TABLE TourSchedule
    ADD CONSTRAINT chk_schedule_seats
        CHECK (bookedSeats >= 0 AND maxSeats > 0),
    ADD CONSTRAINT chk_schedule_max_seats
        CHECK (bookedSeats <= maxSeats);


-- ┌──────────────────────────────────────────────────────────────────┐
-- │  3) Booking — ความถูกต้องทางการเงิน                                │
-- │                                                                  │
-- │  chk_booking_people       : totalPeople > 0                     │
-- │  chk_booking_prices       : totalPrice, discount, netPrice >= 0 │
-- │  chk_booking_discount_cap : discountAmount <= totalPrice        │
-- │  chk_booking_net_price    : netPrice ≈ totalPrice - discount    │
-- │                             (tolerance ±0.01 สำหรับ Decimal)      │
-- └──────────────────────────────────────────────────────────────────┘

ALTER TABLE Booking DROP CONSTRAINT IF EXISTS chk_booking_people;
ALTER TABLE Booking DROP CONSTRAINT IF EXISTS chk_booking_prices;
ALTER TABLE Booking DROP CONSTRAINT IF EXISTS chk_booking_discount_cap;
ALTER TABLE Booking DROP CONSTRAINT IF EXISTS chk_booking_net_price;

ALTER TABLE Booking
    ADD CONSTRAINT chk_booking_people
        CHECK (totalPeople > 0),
    ADD CONSTRAINT chk_booking_prices
        CHECK (totalPrice >= 0 AND discountAmount >= 0 AND netPrice >= 0),
    ADD CONSTRAINT chk_booking_discount_cap
        CHECK (discountAmount <= totalPrice),
    ADD CONSTRAINT chk_booking_net_price
        CHECK (ABS(netPrice - (totalPrice - discountAmount)) < 0.01);
