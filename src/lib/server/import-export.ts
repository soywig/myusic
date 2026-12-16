import { detectFormat } from "#lib/import-export.ts";
import type { Scrobble } from "#lib/scrobble.ts";
import {
  publicAlbum,
  publicArtist,
  publicTrack,
} from "./public-art.ts";
import { z } from "zod";
import type { User } from "./auth";
import { saveListens } from "./listens";
import { type ListenWithTrack, getListensByUser } from "./query-helpers";

const myusicSchema = z.object({
  version: z.literal(1),
  user: z
    .object({
      username: z.string().optional(),
    })
    .optional(),
  listens: z.array(
    z.object({
      listen: z.object({
        listenedAt: z.iso.datetime().pipe(z.coerce.date()),
      }),
      track: z.object({
        title: z.string().min(1),
        artistCredit: z.string(),
        durationMs: z.number().nullable(),
        isrc: z.string().nullable(),
        recordingMbid: z.string().nullable(),
      }),
      album: z
        .object({
          title: z.string().min(1),
          releaseMbid: z.string().nullable(),
          releaseGroupMbid: z.string().nullable(),
        })
        .nullable(),
      artists: z
        .array(
          z.object({
            name: z.string().min(1),
            mbid: z.string().nullable(),
          }),
        )
        .min(1),
    }),
  ),
});

export type MyusicImportData = z.infer<typeof myusicSchema>;

const tag = z.object({ "#text": z.string(), mbid: z.string() });

const lastfmSchema = z.array(
  z.object({
    track: z.array(
      z.object({
        name: z.string().min(1),
        artist: tag.extend({ "#text": z.string().min(1) }),
        album: tag,
        date: z.object({ uts: z.coerce.number().int().positive() }).optional(),
      }),
    ),
  }),
);

type MyusicExportData = {
  version: number;
  user?: {
    username?: string;
  };
  listens: ListenWithTrack[];
};

export async function startExport(user: User): Promise<MyusicExportData> {
  const listens = await getListensByUser(user);

  return {
    version: 1,
    user: {
      username: user.username ?? undefined,
    },
    listens: listens.map((entry) => ({
      ...entry,
      track: publicTrack(entry.track),
      album: entry.album && publicAlbum(entry.album),
      artists: entry.artists.map(publicArtist),
    })),
  };
}

export function startImport(user: User, data: MyusicImportData) {
  return saveListens(
    user.id,
    data.listens.map((item) => ({
      listenedAt: item.listen.listenedAt,
      scrobble: toScrobble(item),
    })),
  );
}

function toScrobble(item: MyusicImportData["listens"][number]): Scrobble {
  return {
    title: item.track.title,
    artist: item.track.artistCredit,
    album: item.album?.title,
    durationMs: item.track.durationMs ?? undefined,
    isrc: item.track.isrc ?? undefined,
    recordingMbid: item.track.recordingMbid ?? undefined,
    releaseMbid: item.album?.releaseMbid ?? undefined,
    releaseGroupMbid: item.album?.releaseGroupMbid ?? undefined,
    artists: item.artists.map((artist) => artist.name),
    artistMbids: item.artists.map((artist) => artist.mbid ?? undefined),
  };
}

export async function convertImport(
  file: File,
): Promise<MyusicImportData | null> {
  switch (await detectFormat(file as File)) {
    case "myusic": {
      const result = myusicSchema.safeParse(JSON.parse(await file.text()));
      return result.success ? result.data : null;
    }
    case "lastfm_json": {
      const result = lastfmSchema.safeParse(JSON.parse(await file.text()));
      return result.success ? parseLastfm(result.data) : null;
    }
    default:
      return null;
  }
}

function parseLastfm(json: unknown): MyusicImportData | null {
  const result = lastfmSchema.safeParse(json);
  if (!result.success) return null;

  const listens: MyusicImportData["listens"] = result.data
    .flatMap((page) => page.track)
    .flatMap(({ name, artist, album, date }) => {
      if (!date) return [];
      return [
        {
          listen: { listenedAt: new Date(date.uts * 1000) },
          track: {
            title: name,
            artistCredit: artist["#text"],
            durationMs: null,
            isrc: null,
            recordingMbid: null,
          },
          album: album["#text"]
            ? {
                title: album["#text"],
                releaseMbid: album.mbid || null,
                releaseGroupMbid: null,
              }
            : null,
          artists: [{ name: artist["#text"], mbid: artist.mbid || null }],
        },
      ];
    });

  return {
    version: 1,
    listens,
  };
}