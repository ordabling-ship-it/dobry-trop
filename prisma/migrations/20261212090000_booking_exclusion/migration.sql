-- Enforced by PostgreSQL across concurrent requests, not just application checks.
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE "Booking" ADD CONSTRAINT "no_overlapping_care" EXCLUDE USING gist (
  "caregiverId" WITH =,
  tsrange("startAt", "endAt", '[)') WITH &&
) WHERE ("status" IN ('REQUESTED', 'ACCEPTED', 'CONFIRMED', 'IN_PROGRESS'));
ALTER TABLE "Booking" ADD CONSTRAINT "booking_positive_interval" CHECK ("endAt" > "startAt");
ALTER TABLE "Booking" ADD CONSTRAINT "booking_nonnegative_amounts" CHECK ("totalGrosze" >= 0 AND "platformGrosze" >= 0);
