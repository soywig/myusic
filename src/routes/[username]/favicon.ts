import ogFavicon from "#lib/assets/favicon.svg?raw";
import { textColorFor, type UserTheme } from "#lib/theme.ts";
import { getThemeForUser } from "./theme";

export async function getFaviconForUsername(username: string) {
  const theme = await getThemeForUser(username);
  if (!theme) return toDataUrl(ogFavicon);
  return getFaviconForTheme(theme);
}

export function getFaviconForTheme(theme: UserTheme) {
  const primaryColor = theme.colors.primary ?? "#ffffff";
  const textColor =
    textColorFor(theme.colors.primary, theme.colors.text) ?? "#000000";
  const textColorIsDark =
    textColorFor(theme.colors.primary, "auto") === "#000000";

  const blackReplacement = textColorIsDark ? textColor : primaryColor;
  const whiteReplacement = textColorIsDark ? primaryColor : textColor;

  const themedFavicon = ogFavicon
    .replace(/fill="black"/g, `fill="${blackReplacement}"`)
    .replace(/fill="white"/g, `fill="${whiteReplacement}"`);

  return toDataUrl(themedFavicon);
}

function toDataUrl(svg: string) {
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
