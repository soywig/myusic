import { detectFormat } from "#lib/import-export.ts";
import type { User } from "./auth";
import { type ListenWithTrack, getListensByUser } from "./query-helpers";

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

export async function startImport(user: User, data: MyusicExportData) {
  // TODO: Implement the logic to import listens into the database for the given user.
  throw new Error("Import functionality is not yet implemented.");
}

export async function convertImport(
  file: File,
): Promise<MyusicExportData | null> {
  switch (await detectFormat(file as File)) {
    case "myusic":
      const contents = await file.text();
      return JSON.parse(contents) as MyusicExportData;
    default:
      return null;
  }
}
