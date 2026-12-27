import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Enable UUID generation
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    // Enums
    await queryRunner.query(`CREATE TYPE "users_role_enum" AS ENUM ('ADMIN', 'DOCK_MANAGER', 'CARRIER_REP')`);
    await queryRunner.query(`CREATE TYPE "dock_slots_docktype_enum" AS ENUM ('CONTAINER', 'LTL', 'REEFER', 'FLATBED')`);
    await queryRunner.query(`CREATE TYPE "dock_slots_status_enum" AS ENUM ('DRAFT', 'PUBLISHED', 'CLOSED', 'CANCELLED')`);
    await queryRunner.query(`CREATE TYPE "carrier_companies_approvalstatus_enum" AS ENUM ('PENDING', 'APPROVED', 'SUSPENDED')`);
    await queryRunner.query(`CREATE TYPE "bookings_status_enum" AS ENUM ('REQUESTED', 'APPROVED', 'REJECTED', 'CANCELLED', 'COMPLETED', 'NO_SHOW')`);
    await queryRunner.query(`CREATE TYPE "bookings_arrivaloutcome_enum" AS ENUM ('ON_TIME', 'LATE', 'NO_SHOW')`);
    await queryRunner.query(`CREATE TYPE "reviews_direction_enum" AS ENUM ('CARRIER_REVIEWS_FACILITY', 'FACILITY_REVIEWS_CARRIER')`);

    // Tables
    await queryRunner.query(`
      CREATE TABLE "facilities" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" varchar(150) NOT NULL,
        "address" varchar(255),
        "city" varchar(100),
        "timezone" varchar(64) NOT NULL,
        "operatingHoursStart" varchar(10),
        "operatingHoursEnd" varchar(10),
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_facilities" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "carrier_companies" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" varchar(150) NOT NULL,
        "registrationNumber" varchar(100) UNIQUE,
        "approvalStatus" "carrier_companies_approvalstatus_enum" NOT NULL DEFAULT 'PENDING',
        "reliabilityScore" decimal(5,2),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_carrier_companies" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "email" varchar(255) NOT NULL UNIQUE,
        "passwordHash" varchar(255) NOT NULL,
        "fullName" varchar(150) NOT NULL,
        "role" "users_role_enum" NOT NULL,
        "facilityId" uuid REFERENCES "facilities"("id"),
        "carrierCompanyId" uuid REFERENCES "carrier_companies"("id"),
        "isActive" boolean NOT NULL DEFAULT true,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_users_role_fk" CHECK (
          ("role" = 'ADMIN' AND "facilityId" IS NULL AND "carrierCompanyId" IS NULL) OR
          ("role" = 'DOCK_MANAGER' AND "facilityId" IS NOT NULL AND "carrierCompanyId" IS NULL) OR
          ("role" = 'CARRIER_REP' AND "carrierCompanyId" IS NOT NULL AND "facilityId" IS NULL)
        )
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "dock_slots" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" varchar(120) NOT NULL,
        "description" text,
        "slotStart" timestamptz NOT NULL,
        "slotEnd" timestamptz NOT NULL,
        "dockType" "dock_slots_docktype_enum" NOT NULL,
        "capacity" integer NOT NULL,
        "bookedCount" integer NOT NULL DEFAULT 0,
        "status" "dock_slots_status_enum" NOT NULL DEFAULT 'DRAFT',
        "photoUrl" varchar(255),
        "facilityId" uuid NOT NULL REFERENCES "facilities"("id") ON DELETE RESTRICT,
        "publishedById" uuid NOT NULL REFERENCES "users"("id"),
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        "updatedAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_dock_slots" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_dock_slots_time" CHECK ("slotEnd" > "slotStart"),
        CONSTRAINT "CHK_dock_slots_capacity" CHECK ("capacity" > 0),
        CONSTRAINT "CHK_dock_slots_booked" CHECK ("bookedCount" <= "capacity")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "bookings" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "dockSlotId" uuid NOT NULL REFERENCES "dock_slots"("id"),
        "carrierCompanyId" uuid NOT NULL REFERENCES "carrier_companies"("id"),
        "requestedById" uuid NOT NULL REFERENCES "users"("id"),
        "referenceNumber" varchar(100) NOT NULL,
        "vehicleRegistration" varchar(50),
        "status" "bookings_status_enum" NOT NULL DEFAULT 'REQUESTED',
        "arrivalOutcome" "bookings_arrivaloutcome_enum",
        "actualArrivalAt" timestamptz,
        "podDocumentUrl" varchar(255),
        "decidedById" uuid REFERENCES "users"("id"),
        "decidedAt" timestamptz,
        "cancelledAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_bookings" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "reviews" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "bookingId" uuid NOT NULL REFERENCES "bookings"("id"),
        "authorId" uuid NOT NULL REFERENCES "users"("id"),
        "direction" "reviews_direction_enum" NOT NULL,
        "rating" smallint NOT NULL,
        "comment" text,
        "isReported" boolean NOT NULL DEFAULT false,
        "reportedById" uuid,
        "reportedAt" timestamptz,
        "createdAt" timestamptz NOT NULL DEFAULT now(),
        CONSTRAINT "PK_reviews" PRIMARY KEY ("id"),
        CONSTRAINT "CHK_reviews_rating" CHECK ("rating" BETWEEN 1 AND 5)
      )
    `);

    // Performance & integrity indexes (Sections 5.4 & 5.5)
    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_users_email" ON "users" ("email")`);
    await queryRunner.query(`CREATE INDEX "IDX_dock_slots_facility_start" ON "dock_slots" ("facilityId", "slotStart")`);
    await queryRunner.query(`CREATE INDEX "IDX_dock_slots_status_start" ON "dock_slots" ("status", "slotStart")`);
    await queryRunner.query(`CREATE INDEX "IDX_dock_slots_type" ON "dock_slots" ("dockType")`);
    await queryRunner.query(`CREATE INDEX "IDX_bookings_carrier_status" ON "bookings" ("carrierCompanyId", "status")`);
    await queryRunner.query(`CREATE INDEX "IDX_bookings_slot" ON "bookings" ("dockSlotId")`);
    await queryRunner.query(`CREATE UNIQUE INDEX "IDX_reviews_booking_direction" ON "reviews" ("bookingId", "direction")`);

    // Partial unique index: stop one carrier company holding two active bookings on the same slot
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_bookings_active_carrier_slot"
      ON "bookings" ("dockSlotId", "carrierCompanyId")
      WHERE "status" IN ('REQUESTED', 'APPROVED')
    `);

    // Partial unique index: prevent duplicate identical posted windows on the same dock
    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_dock_slots_published_window"
      ON "dock_slots" ("facilityId", lower("title"), "slotStart", "slotEnd")
      WHERE "status" = 'PUBLISHED'
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "reviews"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "bookings"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "dock_slots"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "carrier_companies"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "facilities"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "reviews_direction_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "bookings_arrivaloutcome_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "bookings_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "carrier_companies_approvalstatus_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "dock_slots_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "dock_slots_docktype_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "users_role_enum"`);
  }
}
