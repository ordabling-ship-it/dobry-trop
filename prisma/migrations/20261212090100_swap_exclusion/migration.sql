ALTER TABLE "SwapRequest" ADD CONSTRAINT "no_overlapping_swaps" EXCLUDE USING gist (
  "caregiverId" WITH =,
  tsrange("startAt", "endAt", '[)') WITH &&
) WHERE ("status" IN ('ACCEPTED','IN_PROGRESS','AWAITING_CONFIRMATION'));
ALTER TABLE "SwapRequest" ADD CONSTRAINT "swap_positive_interval" CHECK ("endAt" > "startAt" AND "points" > 0);
