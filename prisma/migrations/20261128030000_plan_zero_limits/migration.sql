-- Zero means the resource is not included; NULL continues to mean unlimited.
ALTER TABLE "Plan" DROP CONSTRAINT "plan_limits";
ALTER TABLE "Plan" ADD CONSTRAINT "plan_limits" CHECK (("maxDrivers" IS NULL OR "maxDrivers" >= 0) AND ("maxVehicles" IS NULL OR "maxVehicles" >= 0));
