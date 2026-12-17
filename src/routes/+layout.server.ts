import {
  getGlobals,
  type GlobalSettings,
} from "#lib/server/global-settings.ts";

export const load = async ({ request }) => {
  const globals: GlobalSettings = getGlobals();
  return {
    publicGlobals: {
      defaultPage: globals.defaultPage,
      defaultUserPage: globals.defaultUserPage,
      signUpsEnabled: globals.signUpsEnabled,
      byokSpotifyEnabled: globals.byokSpotifyEnabled,
      userPfpsEnabled: globals.userPfpsEnabled,
    },
  };
};
