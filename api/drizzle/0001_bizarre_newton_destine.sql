CREATE TYPE "public"."fulfillment_type" AS ENUM('DELIVERY', 'DINE_IN');--> statement-breakpoint
ALTER TABLE "orders" ADD COLUMN "fulfillment_type" "fulfillment_type" DEFAULT 'DELIVERY' NOT NULL;