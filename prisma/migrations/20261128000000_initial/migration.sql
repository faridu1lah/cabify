-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "TenantStatus" AS ENUM ('DRAFT', 'ACTIVE', 'SUSPENDED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "MemberRole" AS ENUM ('CUSTOMER', 'OWNER', 'ADMIN', 'PLANNER', 'DRIVER');

-- CreateEnum
CREATE TYPE "MemberStatus" AS ENUM ('INVITED', 'ACTIVE', 'DISABLED');

-- CreateEnum
CREATE TYPE "DomainStatus" AS ENUM ('PENDING', 'VERIFIED', 'DISABLED');

-- CreateEnum
CREATE TYPE "BookingMode" AS ENUM ('TRANSFER', 'HOURLY');

-- CreateEnum
CREATE TYPE "BookingPolicy" AS ENUM ('REQUEST', 'INSTANT');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('REQUESTED', 'CONFIRMED', 'ASSIGNED', 'EN_ROUTE', 'ARRIVED', 'PICKED_UP', 'COMPLETED', 'CANCELLED', 'REJECTED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CARD_AT_DRIVER', 'CASH_AT_DRIVER', 'ONLINE');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('UNPAID', 'PENDING', 'PAID', 'PARTIALLY_REFUNDED', 'REFUNDED', 'FAILED');

-- CreateEnum
CREATE TYPE "TimeUnit" AS ENUM ('MINUTE', 'HOUR');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELLED');

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('PENDING', 'PROCESSING', 'SENT', 'FAILED');

-- CreateTable
CREATE TABLE "Tenant" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" VARCHAR(63) NOT NULL,
    "name" VARCHAR(160) NOT NULL,
    "status" "TenantStatus" NOT NULL DEFAULT 'DRAFT',
    "contactEmail" VARCHAR(254),
    "contactPhone" VARCHAR(32),
    "timezone" VARCHAR(64) NOT NULL DEFAULT 'Europe/Amsterdam',
    "locale" VARCHAR(16) NOT NULL DEFAULT 'nl-NL',
    "currency" CHAR(3) NOT NULL DEFAULT 'EUR',
    "bookingPolicy" "BookingPolicy" NOT NULL DEFAULT 'REQUEST',
    "minimumLeadTimeMinutes" INTEGER NOT NULL DEFAULT 60,
    "bookingHorizonDays" INTEGER NOT NULL DEFAULT 365,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,
    "archivedAt" TIMESTAMPTZ(3),

    CONSTRAINT "Tenant_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TenantBranding" (
    "tenantId" UUID NOT NULL,
    "displayName" VARCHAR(160) NOT NULL,
    "logoUrl" TEXT,
    "primaryColor" CHAR(7) NOT NULL DEFAULT '#1C2541',
    "accentColor" CHAR(7) NOT NULL DEFAULT '#F5A623',
    "defaultTheme" VARCHAR(8) NOT NULL DEFAULT 'dark',
    "welcomeTitle" VARCHAR(160) NOT NULL DEFAULT 'Plan uw reis.',
    "welcomeText" VARCHAR(500),
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "TenantBranding_pkey" PRIMARY KEY ("tenantId")
);

-- CreateTable
CREATE TABLE "TenantDomain" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "hostname" VARCHAR(253) NOT NULL,
    "status" "DomainStatus" NOT NULL DEFAULT 'PENDING',
    "verificationTokenHash" VARCHAR(64),
    "verifiedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "TenantDomain_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" VARCHAR(254) NOT NULL,
    "name" VARCHAR(160),
    "authSubject" VARCHAR(255),
    "emailVerifiedAt" TIMESTAMPTZ(3),
    "disabledAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Membership" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "role" "MemberRole" NOT NULL,
    "status" "MemberStatus" NOT NULL DEFAULT 'INVITED',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Membership_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Customer" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "membershipId" UUID,
    "name" VARCHAR(160) NOT NULL,
    "email" VARCHAR(254),
    "phone" VARCHAR(32),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Customer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VehicleClass" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "description" VARCHAR(500),
    "passengers" INTEGER NOT NULL,
    "luggage" INTEGER NOT NULL,
    "imageUrl" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "VehicleClass_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Vehicle" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "vehicleClassId" UUID NOT NULL,
    "registration" VARCHAR(24) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Vehicle_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Driver" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "membershipId" UUID,
    "name" VARCHAR(160) NOT NULL,
    "phone" VARCHAR(32),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Driver_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AvailabilityBlock" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "driverId" UUID,
    "vehicleId" UUID,
    "startsAt" TIMESTAMPTZ(3) NOT NULL,
    "endsAt" TIMESTAMPTZ(3) NOT NULL,
    "reason" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AvailabilityBlock_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TariffVersion" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "vehicleClassId" UUID NOT NULL,
    "version" INTEGER NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'EUR',
    "baseAmount" DECIMAL(12,4) NOT NULL,
    "perKmAmount" DECIMAL(12,4) NOT NULL,
    "timeAmount" DECIMAL(12,4) NOT NULL,
    "timeUnit" "TimeUnit" NOT NULL DEFAULT 'MINUTE',
    "hourlyAmount" DECIMAL(12,4) NOT NULL,
    "minimumAmount" DECIMAL(12,4) NOT NULL DEFAULT 0,
    "minimumHours" INTEGER NOT NULL DEFAULT 2,
    "taxRate" DECIMAL(5,4) NOT NULL DEFAULT 0,
    "validFrom" TIMESTAMPTZ(3) NOT NULL,
    "validUntil" TIMESTAMPTZ(3),
    "publishedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TariffVersion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Booking" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "reference" VARCHAR(32) NOT NULL,
    "idempotencyKey" VARCHAR(128) NOT NULL,
    "customerId" UUID,
    "vehicleClassId" UUID NOT NULL,
    "tariffVersionId" UUID NOT NULL,
    "mode" "BookingMode" NOT NULL DEFAULT 'TRANSFER',
    "status" "BookingStatus" NOT NULL DEFAULT 'REQUESTED',
    "paymentMethod" "PaymentMethod" NOT NULL DEFAULT 'CARD_AT_DRIVER',
    "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'UNPAID',
    "pickupAt" TIMESTAMPTZ(3) NOT NULL,
    "estimatedEndAt" TIMESTAMPTZ(3) NOT NULL,
    "timezone" VARCHAR(64) NOT NULL DEFAULT 'Europe/Amsterdam',
    "passengers" INTEGER NOT NULL,
    "luggage" INTEGER NOT NULL DEFAULT 0,
    "durationHours" INTEGER,
    "childSeats" INTEGER NOT NULL DEFAULT 0,
    "distanceMeters" INTEGER,
    "durationSeconds" INTEGER,
    "pickupPlaceId" VARCHAR(255),
    "pickupAddress" VARCHAR(500) NOT NULL,
    "destinationPlaceId" VARCHAR(255),
    "destinationAddress" VARCHAR(500),
    "contactName" VARCHAR(160) NOT NULL,
    "contactEmail" VARCHAR(254) NOT NULL,
    "contactPhone" VARCHAR(32) NOT NULL,
    "instructions" VARCHAR(1000),
    "flightNumber" VARCHAR(20),
    "cancellationReason" VARCHAR(500),
    "cancelledAt" TIMESTAMPTZ(3),
    "confirmedAt" TIMESTAMPTZ(3),
    "completedAt" TIMESTAMPTZ(3),
    "revision" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BookingPriceSnapshot" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "bookingId" UUID NOT NULL,
    "currency" CHAR(3) NOT NULL DEFAULT 'EUR',
    "tariffVersion" INTEGER NOT NULL,
    "vehicleClassName" VARCHAR(100) NOT NULL,
    "baseCents" INTEGER NOT NULL,
    "distanceCents" INTEGER NOT NULL DEFAULT 0,
    "timeCents" INTEGER NOT NULL DEFAULT 0,
    "extrasCents" INTEGER NOT NULL DEFAULT 0,
    "discountCents" INTEGER NOT NULL DEFAULT 0,
    "subtotalCents" INTEGER NOT NULL,
    "taxCents" INTEGER NOT NULL,
    "totalCents" INTEGER NOT NULL,
    "taxRate" DECIMAL(5,4) NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BookingPriceSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BookingAccessToken" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "bookingId" UUID NOT NULL,
    "tokenHash" CHAR(64) NOT NULL,
    "expiresAt" TIMESTAMPTZ(3) NOT NULL,
    "revokedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BookingAccessToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BookingEvent" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "bookingId" UUID NOT NULL,
    "actorMembershipId" UUID,
    "fromStatus" "BookingStatus",
    "toStatus" "BookingStatus" NOT NULL,
    "reason" VARCHAR(500),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "BookingEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Assignment" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "bookingId" UUID NOT NULL,
    "driverId" UUID NOT NULL,
    "vehicleId" UUID NOT NULL,
    "assignedByMembershipId" UUID,
    "startsAt" TIMESTAMPTZ(3) NOT NULL,
    "endsAt" TIMESTAMPTZ(3) NOT NULL,
    "releasedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Plan" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" VARCHAR(40) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "maxDrivers" INTEGER,
    "maxVehicles" INTEGER,
    "customDomain" BOOLEAN NOT NULL DEFAULT false,
    "widget" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Plan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subscription" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "planId" UUID NOT NULL,
    "status" "SubscriptionStatus" NOT NULL DEFAULT 'TRIALING',
    "providerCustomerId" VARCHAR(255),
    "providerSubscriptionId" VARCHAR(255),
    "trialEndsAt" TIMESTAMPTZ(3),
    "currentPeriodEnd" TIMESTAMPTZ(3),
    "cancelledAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "actorMembershipId" UUID,
    "action" VARCHAR(100) NOT NULL,
    "entityType" VARCHAR(100) NOT NULL,
    "entityId" VARCHAR(100) NOT NULL,
    "metadata" JSONB,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "tenantId" UUID NOT NULL,
    "bookingId" UUID,
    "deduplicationKey" VARCHAR(160) NOT NULL,
    "template" VARCHAR(100) NOT NULL,
    "recipientEmail" VARCHAR(254) NOT NULL,
    "status" "NotificationStatus" NOT NULL DEFAULT 'PENDING',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "nextAttemptAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lockedUntil" TIMESTAMPTZ(3),
    "sentAt" TIMESTAMPTZ(3),
    "lastErrorCode" VARCHAR(100),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Tenant_slug_key" ON "Tenant"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "TenantDomain_hostname_key" ON "TenantDomain"("hostname");

-- CreateIndex
CREATE INDEX "TenantDomain_tenantId_status_idx" ON "TenantDomain"("tenantId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_authSubject_key" ON "User"("authSubject");

-- CreateIndex
CREATE INDEX "Membership_userId_status_idx" ON "Membership"("userId", "status");

-- CreateIndex
CREATE INDEX "Membership_tenantId_role_status_idx" ON "Membership"("tenantId", "role", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Membership_tenantId_userId_key" ON "Membership"("tenantId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "Membership_tenantId_id_key" ON "Membership"("tenantId", "id");

-- CreateIndex
CREATE INDEX "Customer_tenantId_email_idx" ON "Customer"("tenantId", "email");

-- CreateIndex
CREATE INDEX "Customer_tenantId_membershipId_idx" ON "Customer"("tenantId", "membershipId");

-- CreateIndex
CREATE UNIQUE INDEX "Customer_tenantId_id_key" ON "Customer"("tenantId", "id");

-- CreateIndex
CREATE INDEX "VehicleClass_tenantId_isActive_sortOrder_idx" ON "VehicleClass"("tenantId", "isActive", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "VehicleClass_tenantId_id_key" ON "VehicleClass"("tenantId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "VehicleClass_tenantId_code_key" ON "VehicleClass"("tenantId", "code");

-- CreateIndex
CREATE INDEX "Vehicle_tenantId_vehicleClassId_isActive_idx" ON "Vehicle"("tenantId", "vehicleClassId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_tenantId_id_key" ON "Vehicle"("tenantId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Vehicle_tenantId_registration_key" ON "Vehicle"("tenantId", "registration");

-- CreateIndex
CREATE INDEX "Driver_tenantId_isActive_idx" ON "Driver"("tenantId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "Driver_tenantId_id_key" ON "Driver"("tenantId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Driver_tenantId_membershipId_key" ON "Driver"("tenantId", "membershipId");

-- CreateIndex
CREATE INDEX "AvailabilityBlock_tenantId_driverId_startsAt_idx" ON "AvailabilityBlock"("tenantId", "driverId", "startsAt");

-- CreateIndex
CREATE INDEX "AvailabilityBlock_tenantId_vehicleId_startsAt_idx" ON "AvailabilityBlock"("tenantId", "vehicleId", "startsAt");

-- CreateIndex
CREATE INDEX "TariffVersion_tenantId_vehicleClassId_validFrom_idx" ON "TariffVersion"("tenantId", "vehicleClassId", "validFrom");

-- CreateIndex
CREATE UNIQUE INDEX "TariffVersion_tenantId_id_vehicleClassId_key" ON "TariffVersion"("tenantId", "id", "vehicleClassId");

-- CreateIndex
CREATE UNIQUE INDEX "TariffVersion_tenantId_vehicleClassId_version_key" ON "TariffVersion"("tenantId", "vehicleClassId", "version");

-- CreateIndex
CREATE INDEX "Booking_tenantId_status_pickupAt_idx" ON "Booking"("tenantId", "status", "pickupAt");

-- CreateIndex
CREATE INDEX "Booking_tenantId_pickupAt_idx" ON "Booking"("tenantId", "pickupAt");

-- CreateIndex
CREATE INDEX "Booking_tenantId_customerId_pickupAt_idx" ON "Booking"("tenantId", "customerId", "pickupAt");

-- CreateIndex
CREATE INDEX "Booking_tenantId_vehicleClassId_idx" ON "Booking"("tenantId", "vehicleClassId");

-- CreateIndex
CREATE INDEX "Booking_tenantId_tariffVersionId_vehicleClassId_idx" ON "Booking"("tenantId", "tariffVersionId", "vehicleClassId");

-- CreateIndex
CREATE UNIQUE INDEX "Booking_tenantId_id_key" ON "Booking"("tenantId", "id");

-- CreateIndex
CREATE UNIQUE INDEX "Booking_tenantId_reference_key" ON "Booking"("tenantId", "reference");

-- CreateIndex
CREATE UNIQUE INDEX "Booking_tenantId_idempotencyKey_key" ON "Booking"("tenantId", "idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "BookingPriceSnapshot_tenantId_bookingId_key" ON "BookingPriceSnapshot"("tenantId", "bookingId");

-- CreateIndex
CREATE UNIQUE INDEX "BookingAccessToken_tokenHash_key" ON "BookingAccessToken"("tokenHash");

-- CreateIndex
CREATE INDEX "BookingAccessToken_tenantId_bookingId_idx" ON "BookingAccessToken"("tenantId", "bookingId");

-- CreateIndex
CREATE INDEX "BookingAccessToken_expiresAt_idx" ON "BookingAccessToken"("expiresAt");

-- CreateIndex
CREATE INDEX "BookingEvent_tenantId_bookingId_createdAt_idx" ON "BookingEvent"("tenantId", "bookingId", "createdAt");

-- CreateIndex
CREATE INDEX "BookingEvent_tenantId_actorMembershipId_idx" ON "BookingEvent"("tenantId", "actorMembershipId");

-- CreateIndex
CREATE INDEX "Assignment_tenantId_bookingId_idx" ON "Assignment"("tenantId", "bookingId");

-- CreateIndex
CREATE INDEX "Assignment_tenantId_driverId_startsAt_idx" ON "Assignment"("tenantId", "driverId", "startsAt");

-- CreateIndex
CREATE INDEX "Assignment_tenantId_vehicleId_startsAt_idx" ON "Assignment"("tenantId", "vehicleId", "startsAt");

-- CreateIndex
CREATE INDEX "Assignment_tenantId_assignedByMembershipId_idx" ON "Assignment"("tenantId", "assignedByMembershipId");

-- CreateIndex
CREATE UNIQUE INDEX "Plan_code_key" ON "Plan"("code");

-- CreateIndex
CREATE UNIQUE INDEX "Subscription_tenantId_key" ON "Subscription"("tenantId");

-- CreateIndex
CREATE UNIQUE INDEX "Subscription_providerCustomerId_key" ON "Subscription"("providerCustomerId");

-- CreateIndex
CREATE UNIQUE INDEX "Subscription_providerSubscriptionId_key" ON "Subscription"("providerSubscriptionId");

-- CreateIndex
CREATE INDEX "Subscription_planId_status_idx" ON "Subscription"("planId", "status");

-- CreateIndex
CREATE INDEX "AuditLog_tenantId_createdAt_idx" ON "AuditLog"("tenantId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_tenantId_entityType_entityId_idx" ON "AuditLog"("tenantId", "entityType", "entityId");

-- CreateIndex
CREATE INDEX "AuditLog_tenantId_actorMembershipId_idx" ON "AuditLog"("tenantId", "actorMembershipId");

-- CreateIndex
CREATE INDEX "Notification_status_nextAttemptAt_idx" ON "Notification"("status", "nextAttemptAt");

-- CreateIndex
CREATE INDEX "Notification_tenantId_bookingId_idx" ON "Notification"("tenantId", "bookingId");

-- CreateIndex
CREATE UNIQUE INDEX "Notification_tenantId_deduplicationKey_key" ON "Notification"("tenantId", "deduplicationKey");

-- AddForeignKey
ALTER TABLE "TenantBranding" ADD CONSTRAINT "TenantBranding_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "TenantDomain" ADD CONSTRAINT "TenantDomain_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Membership" ADD CONSTRAINT "Membership_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Membership" ADD CONSTRAINT "Membership_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Customer" ADD CONSTRAINT "Customer_tenantId_membershipId_fkey" FOREIGN KEY ("tenantId", "membershipId") REFERENCES "Membership"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "VehicleClass" ADD CONSTRAINT "VehicleClass_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Vehicle" ADD CONSTRAINT "Vehicle_tenantId_vehicleClassId_fkey" FOREIGN KEY ("tenantId", "vehicleClassId") REFERENCES "VehicleClass"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Driver" ADD CONSTRAINT "Driver_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Driver" ADD CONSTRAINT "Driver_tenantId_membershipId_fkey" FOREIGN KEY ("tenantId", "membershipId") REFERENCES "Membership"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "AvailabilityBlock" ADD CONSTRAINT "AvailabilityBlock_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "AvailabilityBlock" ADD CONSTRAINT "AvailabilityBlock_tenantId_driverId_fkey" FOREIGN KEY ("tenantId", "driverId") REFERENCES "Driver"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "AvailabilityBlock" ADD CONSTRAINT "AvailabilityBlock_tenantId_vehicleId_fkey" FOREIGN KEY ("tenantId", "vehicleId") REFERENCES "Vehicle"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "TariffVersion" ADD CONSTRAINT "TariffVersion_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "TariffVersion" ADD CONSTRAINT "TariffVersion_tenantId_vehicleClassId_fkey" FOREIGN KEY ("tenantId", "vehicleClassId") REFERENCES "VehicleClass"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_tenantId_customerId_fkey" FOREIGN KEY ("tenantId", "customerId") REFERENCES "Customer"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_tenantId_vehicleClassId_fkey" FOREIGN KEY ("tenantId", "vehicleClassId") REFERENCES "VehicleClass"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_tenantId_tariffVersionId_vehicleClassId_fkey" FOREIGN KEY ("tenantId", "tariffVersionId", "vehicleClassId") REFERENCES "TariffVersion"("tenantId", "id", "vehicleClassId") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "BookingPriceSnapshot" ADD CONSTRAINT "BookingPriceSnapshot_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "BookingPriceSnapshot" ADD CONSTRAINT "BookingPriceSnapshot_tenantId_bookingId_fkey" FOREIGN KEY ("tenantId", "bookingId") REFERENCES "Booking"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "BookingAccessToken" ADD CONSTRAINT "BookingAccessToken_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "BookingAccessToken" ADD CONSTRAINT "BookingAccessToken_tenantId_bookingId_fkey" FOREIGN KEY ("tenantId", "bookingId") REFERENCES "Booking"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "BookingEvent" ADD CONSTRAINT "BookingEvent_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "BookingEvent" ADD CONSTRAINT "BookingEvent_tenantId_bookingId_fkey" FOREIGN KEY ("tenantId", "bookingId") REFERENCES "Booking"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "BookingEvent" ADD CONSTRAINT "BookingEvent_tenantId_actorMembershipId_fkey" FOREIGN KEY ("tenantId", "actorMembershipId") REFERENCES "Membership"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_tenantId_bookingId_fkey" FOREIGN KEY ("tenantId", "bookingId") REFERENCES "Booking"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_tenantId_driverId_fkey" FOREIGN KEY ("tenantId", "driverId") REFERENCES "Driver"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_tenantId_vehicleId_fkey" FOREIGN KEY ("tenantId", "vehicleId") REFERENCES "Vehicle"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_tenantId_assignedByMembershipId_fkey" FOREIGN KEY ("tenantId", "assignedByMembershipId") REFERENCES "Membership"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_tenantId_actorMembershipId_fkey" FOREIGN KEY ("tenantId", "actorMembershipId") REFERENCES "Membership"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_tenantId_fkey" FOREIGN KEY ("tenantId") REFERENCES "Tenant"("id") ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_tenantId_bookingId_fkey" FOREIGN KEY ("tenantId", "bookingId") REFERENCES "Booking"("tenantId", "id") ON DELETE RESTRICT ON UPDATE RESTRICT;


-- Business invariants not expressible in Prisma's schema language.
CREATE EXTENSION IF NOT EXISTS btree_gist;
ALTER TABLE "Tenant" ADD CONSTRAINT tenant_limits CHECK ("minimumLeadTimeMinutes" >= 0 AND "bookingHorizonDays" > 0);
ALTER TABLE "VehicleClass" ADD CONSTRAINT vehicle_capacity CHECK (passengers > 0 AND luggage >= 0);
ALTER TABLE "AvailabilityBlock" ADD CONSTRAINT block_resource CHECK (num_nonnulls("driverId", "vehicleId") = 1 AND "endsAt" > "startsAt");
ALTER TABLE "TariffVersion" ADD CONSTRAINT tariff_values CHECK (version > 0 AND "baseAmount" >= 0 AND "perKmAmount" >= 0 AND "timeAmount" >= 0 AND "hourlyAmount" >= 0 AND "minimumAmount" >= 0 AND "minimumHours" > 0 AND "taxRate" BETWEEN 0 AND 1 AND ("validUntil" IS NULL OR "validUntil" > "validFrom"));
ALTER TABLE "Booking" ADD CONSTRAINT booking_values CHECK (passengers > 0 AND luggage >= 0 AND "childSeats" BETWEEN 0 AND passengers AND "estimatedEndAt" > "pickupAt" AND revision > 0 AND ("distanceMeters" IS NULL OR "distanceMeters" >= 0) AND ("durationSeconds" IS NULL OR "durationSeconds" > 0));
ALTER TABLE "Booking" ADD CONSTRAINT booking_mode CHECK ((mode = 'TRANSFER' AND "durationHours" IS NULL AND "destinationAddress" IS NOT NULL AND length(trim("destinationAddress")) > 0) OR (mode = 'HOURLY' AND "durationHours" IS NOT NULL AND "durationHours" > 0));
ALTER TABLE "BookingPriceSnapshot" ADD CONSTRAINT snapshot_values CHECK ("baseCents" >= 0 AND "distanceCents" >= 0 AND "timeCents" >= 0 AND "extrasCents" >= 0 AND "discountCents" >= 0 AND "subtotalCents" >= 0 AND "taxCents" >= 0 AND "totalCents" >= 0 AND "taxRate" BETWEEN 0 AND 1 AND "tariffVersion" > 0 AND "subtotalCents"::bigint = "baseCents"::bigint + "distanceCents" + "timeCents" + "extrasCents" - "discountCents" AND "totalCents"::bigint = "subtotalCents"::bigint + "taxCents");
ALTER TABLE "Assignment" ADD CONSTRAINT assignment_interval CHECK ("endsAt" > "startsAt");
CREATE UNIQUE INDEX assignment_active_booking ON "Assignment" ("tenantId", "bookingId") WHERE "releasedAt" IS NULL;
ALTER TABLE "Assignment" ADD CONSTRAINT assignment_driver_overlap EXCLUDE USING gist ("tenantId" WITH =, "driverId" WITH =, tstzrange("startsAt", "endsAt", '[)') WITH &&) WHERE ("releasedAt" IS NULL);
ALTER TABLE "Assignment" ADD CONSTRAINT assignment_vehicle_overlap EXCLUDE USING gist ("tenantId" WITH =, "vehicleId" WITH =, tstzrange("startsAt", "endsAt", '[)') WITH &&) WHERE ("releasedAt" IS NULL);
ALTER TABLE "Notification" ADD CONSTRAINT notification_attempts CHECK (attempts >= 0);
ALTER TABLE "Plan" ADD CONSTRAINT plan_limits CHECK (("maxDrivers" IS NULL OR "maxDrivers" > 0) AND ("maxVehicles" IS NULL OR "maxVehicles" > 0));
CREATE FUNCTION protect_price_snapshot() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'Booking price snapshots are immutable' USING ERRCODE = '23514';
END;
$$;
CREATE TRIGGER immutable_price_snapshot BEFORE UPDATE OR DELETE ON "BookingPriceSnapshot" FOR EACH ROW EXECUTE FUNCTION protect_price_snapshot();
CREATE FUNCTION protect_published_tariff() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF OLD."publishedAt" IS NOT NULL THEN
    IF TG_OP = 'DELETE' THEN
      RAISE EXCEPTION 'Published tariffs cannot be deleted' USING ERRCODE = '23514';
    END IF;
    IF (to_jsonb(NEW) - 'validUntil') IS DISTINCT FROM (to_jsonb(OLD) - 'validUntil') THEN
      RAISE EXCEPTION 'Create a new tariff version to change published prices' USING ERRCODE = '23514';
    END IF;
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER immutable_published_tariff BEFORE UPDATE OR DELETE ON "TariffVersion" FOR EACH ROW EXECUTE FUNCTION protect_published_tariff();
