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
