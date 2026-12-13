import { detectFormat } from "#lib/import-export.ts";
import type { Scrobble } from "#lib/scrobble.ts";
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
    listens,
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
    default:
      return null;
  }
}
