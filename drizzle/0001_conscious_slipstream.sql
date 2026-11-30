CREATE TABLE "payment_events" (
	"event_id" text PRIMARY KEY NOT NULL,
	"provider" text NOT NULL,
	"provider_ref" text NOT NULL,
	"status" text NOT NULL,
	"organizer_id" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL
);
