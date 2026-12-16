import { getTrackScrobble } from "./tracks.ts";
import type { Scrobble } from "#lib/scrobble.ts";

export type NowListening = { trackId: number; startedAt: number };
export type NowListeningMetadata = Scrobble &
  NowListening & { albumId: number | null; albumArtUrl?: string };

type Listener = (track: NowListening | null) => void;

const currentState = new Map<string, NowListening>();
const listeners = new Map<string, Set<Listener>>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

export function getPlayingNow(userId: string): NowListening | null {
  return currentState.get(userId) ?? null;
}

export async function getPlayingNowMetadata(
  userId: string,
  playingNow = getPlayingNow(userId),
): Promise<NowListeningMetadata | null> {
  if (!playingNow) return null;

  const stored = await getTrackScrobble(playingNow.trackId);
  if (!stored || getPlayingNow(userId) !== playingNow) return null;

  return {
    ...stored.scrobble,
    ...playingNow,
    albumId: stored.album?.id ?? null,
    ...(stored.album?.artUrl
      ? { albumArtUrl: stored.album.artUrl }
      : {}),
  };
}

function notifyListeners(userId: string) {
  listeners.get(userId)?.forEach((listener) => {
    try {
      listener(currentState.get(userId) ?? null);
    } catch (error) {
      console.error("Playing-now listener failed", error);
    }
  });
}

export function setPlayingNow(
  userId: string,
  nowListening: NowListening | null,
  durationMs?: number,
) {
  if (nowListening) currentState.set(userId, nowListening);
  else currentState.delete(userId);

  notifyListeners(userId);

  clearTimeout(timers.get(userId));
  if (nowListening) {
    timers.set(
      userId,
      setTimeout(() => {
        timers.delete(userId);
        setPlayingNow(userId, null);
      }, (durationMs ?? 5 * 60 * 1000) + 5000),
    );
  } else {
    timers.delete(userId);
  }
}

export function subscribe(userId: string, listener: Listener): () => void {
  if (!listeners.has(userId)) {
    listeners.set(userId, new Set());
  }
  const userListeners = listeners.get(userId)!;
  userListeners.add(listener);
  return () => {
    userListeners.delete(listener);
    if (userListeners.size === 0) {
      listeners.delete(userId);
    }
  };
}
