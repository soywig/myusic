export type Scrobble = {
  artist: string;
  artists?: string[];
  artistMbids?: (string | undefined)[];
  title: string;
  album?: string;
  durationMs?: number;
  isrc?: string;
  artUrl?: string;
  releaseMbid?: string;
  releaseGroupMbid?: string;
  recordingMbid?: string;
};
