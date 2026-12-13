import type { Scrobble } from "./scrobble.ts";

export type ListenHistoryItem = {
  listenedAt: string;
  trackId: number;
  scrobble: Scrobble;
  artUrl?: string;
};
