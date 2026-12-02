import type { TrackMetadata } from "./listenbrainz/types";

export type PlayingNow = TrackMetadata & {
  started_at: number; // Date.now()
};

type Listener = (track: PlayingNow | null) => void;

const currentState = new Map<string, PlayingNow>();
const listeners = new Map<string, Set<Listener>>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();

export function getPlayingNow(userId: string): PlayingNow | null {
  return currentState.get(userId) ?? null;
}

export function setPlayingNow(userId: string, track: PlayingNow | null) {
  if (track) currentState.set(userId, track);
  else currentState.delete(userId);

  listeners.get(userId)?.forEach((listener) => {
    try {
      listener(currentState.get(userId) ?? null);
    } catch (error) {
      console.error("Playing-now listener failed", error);
    }
  });

  clearTimeout(timers.get(userId));
  if (track) {
    const info = track.additional_info;
    const durationMs =
      typeof info?.duration_ms === "number"
        ? info.duration_ms
        : typeof info?.duration === "number"
          ? info.duration * 1000
          : 5 * 60 * 1000;
    timers.set(
      userId,
      setTimeout(() => {
        timers.delete(userId);
        setPlayingNow(userId, null);
      }, durationMs + 5000),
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
