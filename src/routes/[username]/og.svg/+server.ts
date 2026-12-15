import discSvg from "#lib/assets/disc.svg?raw";
import {
  countArtists,
  countListens,
  getLovedTracks,
  getUserByUsername,
} from "#lib/server/query-helpers.ts";
import { defaultTheme, secondaryColorFor, type UserTheme } from "#lib/theme.ts";
import { error } from "@sveltejs/kit";
import { pfpUrl } from "../pfp.ts";
import { hydrateTheme } from "../theme.ts";
import plexMonoFont from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2?inline";
import template from "./template.svg?raw";

export const GET = async ({ params }) => {
  const user = await getUserByUsername(params.username);

  if (!user) {
    error(404, "User not found");
  }

  const savedTheme: UserTheme | null = user.theme && JSON.parse(user.theme);
  const theme = hydrateTheme(savedTheme ?? defaultTheme);
  const gradient = secondaryColorFor(
    theme.colors.primary,
    theme.colors.secondary,
  );

  const [displayName, since, listens, artists, loved] = [
    user.name,
    user.createdAt,
    await countListens(user.id),
    await countArtists(user.id),
    (await getLovedTracks(user.id)).length,
  ];

  const pfpResponse = await fetch(pfpUrl(user));
  const pfp = `data:${pfpResponse.headers.get("content-type") ?? "image/png"};base64,${Buffer.from(
    await pfpResponse.arrayBuffer(),
  ).toString("base64")}`;

  const disc = `data:image/svg+xml;base64,${Buffer.from(discSvg).toString(
    "base64",
  )}`;

  const svg: string = template
    .replace("%template.pfp%", pfp)
    .replace("%template.disc%", disc)
    .replace("%template.plexMonoFont%", plexMonoFont)
    .replace("%template.since%", since.toISOString().slice(0, 10))
    .replace("%template.listens%", listens.toLocaleString("en-US"))
    .replace("%template.artists%", artists.toLocaleString("en-US"))
    .replace("%template.loved%", loved.toLocaleString("en-US"));

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=0",
      "Content-Disposition": `inline; filename="${user.username}.svg"`,
    },
  });
};
