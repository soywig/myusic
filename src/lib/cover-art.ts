export const artUrlFromReleaseGroupMbid = (mbid: string): string => {
  return `https://coverartarchive.org/release-group/${mbid}/front-250`;
};

export const artUrlFromReleaseMbid = (mbid: string): string => {
  return `https://coverartarchive.org/release/${mbid}/front-250`;
};
