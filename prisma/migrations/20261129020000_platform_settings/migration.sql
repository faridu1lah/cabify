CREATE TABLE "PlatformSettings" (
 "id" VARCHAR(16) PRIMARY KEY DEFAULT 'platform',
 "name" VARCHAR(100) NOT NULL DEFAULT 'Cabfiy',
 "contactEmail" VARCHAR(254), "contactPhone" VARCHAR(32),
 "defaultBookingPolicy" "BookingPolicy" NOT NULL DEFAULT 'REQUEST',
 "minimumLeadTimeMinutes" INTEGER NOT NULL DEFAULT 60,
 "bookingHorizonDays" INTEGER NOT NULL DEFAULT 365,
 "domainTarget" VARCHAR(253), "domainIps" VARCHAR(500),
 "updatedAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT "platform_settings_singleton" CHECK (id = 'platform'),
 CONSTRAINT "platform_settings_limits" CHECK ("minimumLeadTimeMinutes" >= 0 AND "bookingHorizonDays" > 0)
);
