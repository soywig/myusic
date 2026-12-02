export type ListenBrainzSubmissionItem = {
  listened_at: number;
  track_metadata: TrackMetadata;
};

export type TrackMetadata = {
  artist_name: string;
  track_name: string;
  release_name?: string;
  additional_info?: TrackAdditionalInfo;
};

export type TrackAdditionalInfo = {
  duration?: number;
  duration_ms?: number;
  artist_names?: string[];
  art_url?: string;
  release_group_mbid?: string;
  release_mbid?: string;
  recording_mbid?: string;
  [key: string]: unknown;
};
