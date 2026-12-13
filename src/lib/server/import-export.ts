import { detectFormat } from "#lib/import-export.ts";
import { z } from "zod";
import type { User } from "./auth";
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
      artists: z.array(
        z.object({
          name: z.string().min(1),
          mbid: z.string().nullable(),
        }),
      ),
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

export async function startImport(user: User, data: MyusicImportData) {
  // TODO: Implement the logic to import listens into the database for the given user.
  throw new Error("Import functionality is not yet implemented.");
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
