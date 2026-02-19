-- ===========================================
-- TourThaiHub: DB-Level CHECK Constraints
-- Idempotent: safe to run multiple times
-- Run AFTER: prisma migrate deploy
-- ===========================================

-- Tour: price & people validation
ALTER TABLE Tour DROP CONSTRAINT IF EXISTS chk_tour_price;
ALTER TABLE Tour DROP CONSTRAINT IF EXISTS chk_tour_people;
ALTER TABLE Tour
  ADD CONSTRAINT chk_tour_price CHECK (price >= 0),
  ADD CONSTRAINT chk_tour_people CHECK (minPeople >= 1 AND maxPeople >= minPeople);

-- TourSchedule: seat integrity
ALTER TABLE TourSchedule DROP CONSTRAINT IF EXISTS chk_schedule_seats;
ALTER TABLE TourSchedule DROP CONSTRAINT IF EXISTS chk_schedule_max_seats;
ALTER TABLE TourSchedule
  ADD CONSTRAINT chk_schedule_seats CHECK (bookedSeats >= 0 AND maxSeats > 0),
  ADD CONSTRAINT chk_schedule_max_seats CHECK (bookedSeats <= maxSeats);

-- Booking: financial integrity (ABS tolerance for Decimal)
ALTER TABLE Booking DROP CONSTRAINT IF EXISTS chk_booking_people;
ALTER TABLE Booking DROP CONSTRAINT IF EXISTS chk_booking_prices;
ALTER TABLE Booking DROP CONSTRAINT IF EXISTS chk_booking_discount_cap;
ALTER TABLE Booking DROP CONSTRAINT IF EXISTS chk_booking_net_price;
ALTER TABLE Booking
  ADD CONSTRAINT chk_booking_people CHECK (totalPeople > 0),
  ADD CONSTRAINT chk_booking_prices CHECK (totalPrice >= 0 AND discountAmount >= 0 AND netPrice >= 0),
  ADD CONSTRAINT chk_booking_discount_cap CHECK (discountAmount <= totalPrice),
  ADD CONSTRAINT chk_booking_net_price CHECK (ABS(netPrice - (totalPrice - discountAmount)) < 0.01);
