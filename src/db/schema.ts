import { boolean, date, integer, pgTable, primaryKey, text, timestamp, uuid } from "drizzle-orm/pg-core";

/** An organizer is identified by email. `unlocked` covers all their groups. */
export const organizers = pgTable("organizers", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  unlocked: boolean("unlocked").notNull().default(false),
  unlockedAt: timestamp("unlocked_at"),
  paymentRef: text("payment_ref"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const groups = pgTable("groups", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizerId: uuid("organizer_id").notNull().references(() => organizers.id, { onDelete: "cascade" }),
  /** Secret in the organizer's magic link: /g/<adminToken> */
  adminToken: text("admin_token").notNull().unique(),
  name: text("name").notNull(),
  exchangeDate: date("exchange_date"),
  budget: text("budget"),
  drawnAt: timestamp("drawn_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const participants = pgTable("participants", {
  id: uuid("id").primaryKey().defaultRandom(),
  groupId: uuid("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  email: text("email"), // optional, link-only is the default
  /** Secret in the private reveal link: /r/<token> */
  token: text("token").notNull().unique(),
  /** Who this participant gives to. Null before the draw. */
  givesToId: uuid("gives_to_id"),
  seenAt: timestamp("seen_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** giver must not be matched with receiver. Gated behind unlock. */
export const exclusions = pgTable(
  "exclusions",
  {
    groupId: uuid("group_id").notNull().references(() => groups.id, { onDelete: "cascade" }),
    giverId: uuid("giver_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
    receiverId: uuid("receiver_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.giverId, t.receiverId] })],
);

export const wishlistItems = pgTable("wishlist_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  participantId: uuid("participant_id").notNull().references(() => participants.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  url: text("url"),
  note: text("note"),
  /** Set when the giver taps "I'll get this". Never shown to the owner. */
  reservedById: uuid("reserved_by_id"),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/** Processed payment webhooks, for idempotency. */
export const paymentEvents = pgTable("payment_events", {
  eventId: text("event_id").primaryKey(),
  provider: text("provider").notNull(),
  providerRef: text("provider_ref").notNull(),
  status: text("status").notNull(),
  organizerId: uuid("organizer_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
