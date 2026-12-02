export type MbRelease = {
  id: string;
  title: string;
  status?: string;
  "release-group"?: { id: string };
  media?: { track?: { number?: string }[] }[];
};

export type MbRecording = {
  id: string;
  score?: number;
  releases?: MbRelease[];
  "artist-credit"?: { artist?: { id: string } }[];
};

export type MbReleaseGroup = { id: string; title: string; score?: number };
