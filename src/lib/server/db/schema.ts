import {
  index,
  integer,
  primaryKey,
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
    trackId: integer("track_id").references(() => track.id),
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

export const metadataLookup = sqliteTable("metadata_lookup", {
  key: text("key").primaryKey(), // isrc or "artist|track|release" lookup key
  result: text("result", { mode: "json" }), // null = not found
  checkedAt: integer("checked_at", { mode: "timestamp" }).notNull(),
});

const id = () => integer("id").primaryKey({ autoIncrement: true });
const key = () => text("key").notNull().unique(); // normalized, for dedupe

export const artist = sqliteTable("artist", {
  id: id(),
  key: key(),
  name: text("name").notNull(),
  mbid: text("mbid"),
  pfpUrl: text("pfp_url"),
});

export const album = sqliteTable("album", {
  id: id(),
  key: key(),
  artistId: integer("artist_id")
    .notNull()
    .references(() => artist.id),
  title: text("title").notNull(),
  releaseMbid: text("release_mbid"),
  releaseGroupMbid: text("release_group_mbid"),
  artUrl: text("art_url"),
});

export const track = sqliteTable("track", {
  id: id(),
  key: key(),
  title: text("title").notNull(),
  artistCredit: text("artist_credit").notNull(), // display: "A, B"
  albumId: integer("album_id").references(() => album.id),
  durationMs: integer("duration_ms"),
  isrc: text("isrc"),
  recordingMbid: text("recording_mbid"),
  checkedAt: integer("checked_at", { mode: "timestamp" }), // bye metadata_lookup
});

export const trackArtist = sqliteTable(
  "track_artist",
  {
    trackId: integer("track_id")
      .notNull()
      .references(() => track.id),
    artistId: integer("artist_id")
      .notNull()
      .references(() => artist.id),
  },
  (t) => [primaryKey({ columns: [t.trackId, t.artistId] })],
);

export type Listen = typeof listen.$inferSelect;
export type MetadataLookup = typeof metadataLookup.$inferSelect;

export * from "./auth.schema";
