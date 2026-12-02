import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { user } from "./auth.schema";

export const listen = sqliteTable(
  "listen",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    listenedAt: integer("listened_at", { mode: "timestamp" }).notNull(),
    artistName: text("artist_name").notNull(),
    artistNames: text("artist_names", { mode: "json" }).$type<string[]>(),
    trackName: text("track_name").notNull(),
    releaseName: text("release_name"),
    durationMs: integer("duration_ms"),
    additionalInfo: text("additional_info", { mode: "json" }).$type<
      Record<string, unknown>
    >(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [
    uniqueIndex("listens_dedupe").on(
      t.userId,
      t.listenedAt,
      t.artistName,
      t.trackName,
    ),
    index("listens_user_time").on(t.userId, t.listenedAt),
  ],
);

export const apiToken = sqliteTable("api_token", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

export const metadataLookup = sqliteTable("metadata_lookup", {
  key: text("key").primaryKey(), // isrc or "artist|track|release" lookup key
  result: text("result", { mode: "json" }), // null = not found
  checkedAt: integer("checked_at", { mode: "timestamp" }).notNull(),
});

export type Listen = typeof listen.$inferSelect;
export type ApiToken = typeof apiToken.$inferSelect;
export type MetadataLookup = typeof metadataLookup.$inferSelect;

export * from "./auth.schema";
