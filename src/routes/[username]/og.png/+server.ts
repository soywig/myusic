import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { Resvg } from "@resvg/resvg-js";
import { error } from "@sveltejs/kit";

const plexMonoMediumFont = join(
  dirname(
    createRequire(import.meta.url).resolve("@expo-google-fonts/ibm-plex-mono"),
  ),
  "500Medium",
  "IBMPlexMono_500Medium.ttf",
);

export const GET = async ({ params, url }) => {
  const svgUrl = new URL(
    `/${encodeURIComponent(params.username)}/og.svg`,
    url.origin,
  );
  const svgResponse = await fetch(svgUrl);

  if (!svgResponse.ok) {
    error(svgResponse.status, "Open Graph image not found");
  }

  const svg = await svgResponse.text();
  const png = new Resvg(Buffer.from(svg, "utf-8"), {
    font: {
      fontFiles: [plexMonoMediumFont],
      loadSystemFonts: false,
      defaultFontFamily: "IBM Plex Mono",
    },
  })
    .render()
    .asPng();

  return new Response(new Uint8Array(png), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=0",
    },
  });
};
