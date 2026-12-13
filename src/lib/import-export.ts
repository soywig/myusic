export type ImportFormats =
  "myusic" | "lastfm_json" | "lastfm_csv" | "listenbrainz" | "koito";

export async function detectFormat(
  file: File | null,
): Promise<ImportFormats | null | undefined> {
  if (!file) return undefined;
  if (file.type === "application/json") {
    const fileContent = await file.text();
    const fileData = JSON.parse(fileContent);
    if (
      fileData &&
      fileData.version &&
      fileData.listens &&
      Array.isArray(fileData.listens)
    ) {
      return "myusic";
    }
    if (
      fileData &&
      Array.isArray(fileData) &&
      fileData[0]?.track &&
      fileData[0]?.["@attr"]
    ) {
      return "lastfm_json";
    }
  }
  return null;
}
