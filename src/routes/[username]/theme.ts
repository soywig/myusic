import { getUserByUsername } from "#lib/server/query-helpers.ts";
import type { UserTheme } from "#lib/theme.ts";
import { defaultTheme } from "#lib/theme.ts";

export async function getThemeForUser(
  username: string,
): Promise<UserTheme | null> {
  const user = await getUserByUsername(username);
  if (!user) {
    return null;
  }
  const savedTheme: UserTheme | null = user.theme && JSON.parse(user.theme);
  return savedTheme;
}

export function hydrateTheme(theme: UserTheme): UserTheme {
  return {
    colors: {
      ...defaultTheme.colors,
      ...(theme.colors ?? {}),
    },
    fonts: {
      headings: {
        ...defaultTheme.fonts.headings,
        ...theme.fonts?.headings,
      },
      body: {
        ...defaultTheme.fonts.body,
        ...theme.fonts?.body,
      },
      labels: {
        ...defaultTheme.fonts.labels,
        ...theme.fonts?.labels,
      },
    },
  };
}
