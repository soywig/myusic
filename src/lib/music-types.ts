export type Track = {
  artistName: string;
  trackName: string;
  artUrl?: string;
};

export type Artist = {
  name: string;
  pfpUrl?: string;
};

export type Album = {
  name: string;
  artist: string;
  artUrl?: string;
};
