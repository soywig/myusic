export async function pfpUrlByArtistName(
  artistName: string,
): Promise<string | undefined> {
  const template = `https://api.deezer.com/search/artist?q=${encodeURIComponent(artistName)}`;
  const response = await fetch(template);
  if (!response.ok) {
    console.error(
      `Failed to fetch artist data for ${artistName}: ${response.statusText}`,
    );
    return undefined;
  }
  const data = await response.json();
  try {
    console.log(
      `Extracted picture URL for ${artistName}: ${data.data[0].picture}`,
    );
    return data.data[0].picture as string | undefined;
  } catch (error) {
    console.error(`Failed to extract picture URL for ${artistName}: ${error}`);
    return undefined;
  }
}
