import {
  getGlobals,
  type GlobalSettings,
} from "#lib/server/global-settings.ts";
import { shouldOnboardingRun } from "#lib/server/onboarding.ts";
import { redirect } from "@sveltejs/kit";

export const load = async ({ request, route }) => {
  const globals: GlobalSettings = getGlobals();

  if (route.id !== "/i/onboarding") {
    if (shouldOnboardingRun()) {
      redirect(302, "/i/onboarding");
    }
  }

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
