import Database from "better-sqlite3";
import { eq, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { listen } from "../src/lib/server/db/schema.ts";
import { getOrCreateTrack } from "../src/lib/server/tracks.ts";

const db = drizzle(new Database(process.env.DATABASE_URL!));

const pending = db.select().from(listen).where(isNull(listen.trackId)).all();
console.log(`${pending.length} listens to migrate`);

db.transaction((tx) => {
  for (const old of pending) {
    const info = old.additionalInfo ?? {};
    const trackId = getOrCreateTrack(tx, {
      artist: old.artistName,
      artists: old.artistNames ?? undefined,
      title: old.trackName,
      album: old.releaseName ?? undefined,
      durationMs: old.durationMs ?? undefined,
      isrc: info.isrc as string | undefined,
      artUrl: info.art_url as string | undefined,
    });
    tx.update(listen).set({ trackId }).where(eq(listen.id, old.id)).run();
  }
});

console.log("done ✨");
