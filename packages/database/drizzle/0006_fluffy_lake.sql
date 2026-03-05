CREATE TYPE "public"."mfa_status" AS ENUM('pending', 'active');--> statement-breakpoint
CREATE TYPE "public"."mfa_type" AS ENUM('totp');--> statement-breakpoint
CREATE TYPE "public"."outbox_status" AS ENUM('PENDING', 'PROCESSED');--> statement-breakpoint
CREATE TYPE "public"."user_roles" AS ENUM('admin', 'member', 'moderator');--> statement-breakpoint
CREATE TABLE "tenant_oauth_configs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"provider" varchar(50) NOT NULL,
	"client_id" text NOT NULL,
	"client_secret" text NOT NULL,
	"is_enabled" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "mfa_factors" ALTER COLUMN "type" SET DEFAULT 'totp'::"public"."mfa_type";--> statement-breakpoint
ALTER TABLE "mfa_factors" ALTER COLUMN "type" SET DATA TYPE "public"."mfa_type" USING "type"::"public"."mfa_type";--> statement-breakpoint
ALTER TABLE "mfa_factors" ALTER COLUMN "status" SET DEFAULT 'pending'::"public"."mfa_status";--> statement-breakpoint
ALTER TABLE "mfa_factors" ALTER COLUMN "status" SET DATA TYPE "public"."mfa_status" USING "status"::"public"."mfa_status";--> statement-breakpoint
ALTER TABLE "outbox" ALTER COLUMN "status" SET DEFAULT 'PENDING'::"public"."outbox_status";--> statement-breakpoint
ALTER TABLE "outbox" ALTER COLUMN "status" SET DATA TYPE "public"."outbox_status" USING "status"::"public"."outbox_status";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'member'::"public"."user_roles";--> statement-breakpoint
ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE "public"."user_roles" USING "role"::"public"."user_roles";--> statement-breakpoint
ALTER TABLE "tenant_oauth_configs" ADD CONSTRAINT "tenant_oauth_configs_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "tenant_provider_idx" ON "tenant_oauth_configs" USING btree ("tenant_id","provider");