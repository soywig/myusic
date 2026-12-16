import discSvg from "#lib/assets/disc.svg?raw";
import flexTtf from "#lib/assets/fonts/google-sans-flex.ttf?inline";
import {
  countArtists,
  countListens,
  getLovedTracks,
  getUserByUsername,
} from "#lib/server/query-helpers.ts";
import {
  defaultTheme,
  secondaryColorFor,
  textColorFor,
  type UserTheme,
} from "#lib/theme.ts";
import comic from "@fontsource/comic-neue/files/comic-neue-latin-700-normal.woff?inline";
import courier from "@fontsource/cousine/files/cousine-latin-700-normal.woff?inline";
import serif from "@fontsource/gelasio/files/gelasio-latin-700-normal.woff?inline";
import plexMonoFont from "@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2?inline";
import mono from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-800-normal.woff?inline";
import { error } from "@sveltejs/kit";
import { clampChroma, formatHex, interpolate } from "culori";
import * as fontkit from "fontkit";
import { pfpUrl } from "../pfp.ts";
import { hydrateTheme } from "../theme.ts";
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

  const gradientStops = (from: string, to: string, steps = 16) => {
    const mix = interpolate([from, to], "oklch");

    return Array.from({ length: steps + 1 }, (_, i) => {
      const t = i / steps;
      const color = formatHex(clampChroma(mix(t), "oklch"));
      return `<stop offset="${t}" stop-color="${color}" />`;
    }).join("");
  };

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

  const title = titleSvg(user.name, theme);

  const svg: string = template
    .replace("%template.pfp%", pfp)
    .replace("%template.disc%", disc)
    .replace("%template.title%", title)
    .replace("%template.plexMonoFont%", plexMonoFont)
    .replace("%template.since%", since.toISOString().slice(0, 10))
    .replace("%template.listens%", listens.toLocaleString("en-US"))
    .replace("%template.artists%", artists.toLocaleString("en-US"))
    .replace("%template.loved%", loved.toLocaleString("en-US"))
    .replace(
      "%template.backgroundGradient%",
      gradientStops(gradient[0], gradient[1]),
    )
    .replaceAll(
      "%template.textcolor%",
      textColorFor(theme.colors.primary, theme.colors.text) ?? "#fff",
    );

  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=3600",
    },
  });
};

const load = (dataUrl: string) =>
  fontkit.create(Buffer.from(dataUrl.split(",")[1], "base64")) as fontkit.Font;

const flex = load(flexTtf);
const headingFonts: Record<string, fontkit.Font> = {
  "font-serif": load(serif),
  "font-mono": load(mono),
  "font-mono-serif": load(courier),
  "font-comic": load(comic),
};

const titleSvg = (username: string, theme: UserTheme) => {
  const clamp = (n: number, min: number, max: number) =>
    Math.min(max, Math.max(min, n));
  const length = [...username].length;
  const key = theme.fonts.headings.font;

  const font =
    headingFonts[key ?? ""] ??
    flex.getVariation({
      wght: key ? 900 : clamp((21 - length) * 100, 100, 800),
      wdth: key ? 100 : clamp(125 - (length - 8) * 12.5, 50, 125),
      opsz: 114,
    });

  return `<svg x="542.9" y="116.5" width="608.6" height="134">${titlePaths(username, font, textColorFor(theme.colors.primary, theme.colors.text) ?? "#000000")}</svg>`;
};

const titlePaths = (text: string, font: fontkit.Font, color: string) => {
  const { glyphs, positions, advanceWidth } = font.layout(text);

  const scale = Math.min(113.74 / font.unitsPerEm, 608.6 / advanceWidth);
  let x = 0;
  const paths = glyphs.map((glyph, i) => {
    const { xOffset, yOffset, xAdvance } = positions[i];
    const path = `<path transform="translate(${x + xOffset} ${yOffset})" d="${glyph.path.toSVG()}"/>`;
    x += xAdvance;
    return path;
  });

  const left = 608.6 / 2 - (x * scale) / 2;
  const baseline = 134 / 2 + ((font.ascent + font.descent) / 2) * scale;

  return `<g fill="${color}" transform="translate(${left} ${baseline}) scale(${scale} ${-scale})">${paths.join("")}</g>`;
};