import {
  integer,
  primaryKey,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";
import { user } from "./auth.schema";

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
  artUrl: text("art_url"),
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
    position: integer("position").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.trackId, t.artistId] })],
);

export const listen = sqliteTable(
  "listen",
  {
    id: id(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id),
    trackId: integer("track_id")
      .notNull()
      .references(() => track.id),
    listenedAt: integer("listened_at", { mode: "timestamp" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (t) => [uniqueIndex("listen_dedupe").on(t.userId, t.listenedAt, t.trackId)],
);

export const lovedTracks = sqliteTable(
  "loved_tracks",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    trackId: integer("track_id")
      .notNull()
      .references(() => track.id),
    lovedAt: integer("loved_at", { mode: "timestamp" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.trackId] })],
);

export const globalSettings = sqliteTable("global_settings", {
  id: integer("id").primaryKey(), // always 1
  defaultPage: text("default_page", { enum: ["user", "about"] })
    .notNull()
    .default("user"),
  defaultUserPage: text("default_user_page"),
  signUpsEnabled: integer("sign_ups_enabled", { mode: "boolean" })
    .notNull()
    .default(true),
  byokSpotifyEnabled: integer("byok_spotify_enabled", { mode: "boolean" })
    .notNull()
    .default(false),
  imageCacheEnabled: integer("image_cache_enabled", { mode: "boolean" })
    .notNull()
    .default(true),
  userPfpsEnabled: integer("user_pfps_enabled", { mode: "boolean" })
    .notNull()
    .default(true),
});

export const obsession = sqliteTable("obsession", {
  id: id(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  trackId: integer("track_id")
    .notNull()
    .references(() => track.id),
  startedAt: integer("started_at", { mode: "timestamp" }).notNull(),
  endedAt: integer("ended_at", { mode: "timestamp" }).notNull(),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export type Listen = typeof listen.$inferSelect;
export type Track = typeof track.$inferSelect;
export type Album = typeof album.$inferSelect;
export type Artist = typeof artist.$inferSelect;

export * from "./auth.schema";
