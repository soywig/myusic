import { auth } from "#lib/server/auth.ts";
import { getGlobals } from "#lib/server/global-settings.ts";
import { ORIGIN } from "$app/env/private";
import { redirect } from "@sveltejs/kit";

export async function load({ request }) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session?.user?.username) {
    redirect(302, "/");
  }

  const globalSpotifyEnabled = false; // TODO: replace with a check for the global settings

  const methods = [
    {
      id: "listenbrainz",
      name: "Simulate ListenBrainz",
      description: "Connect most ListenBrainz-compatible clients to Myusic.",
      available: true,
      icon: "metabrainz" as const,
    },
    {
      id: "lastfm",
      name: "Simulate Last.fm",
      description:
        "Available soon. Connect most Last.fm-compatible clients to Myusic.",
      available: false,
      icon: "lastfm" as const,
    },
    ...(globalSpotifyEnabled
      ? [
          {
            id: "spotify_oauth",
            name: "Spotify (OAuth)",
            description:
              "Available soon. Connect your Spotify account directly to Myusic. This Myusic instance might have limits about using this method.",
            available: false,
            icon: "spotify" as const,
          },
        ]
      : []),
    {
      id: "spotify_api",
      name: "Spotify (API Key)",
      description:
        "Available soon. Requires Spotify Premium. Connect your Spotify account using your own API key.",
      available: getGlobals().byokSpotifyEnabled,
      learnWhy: "example",
      icon: "spotify" as const,
    },
  ];

  return {
    instance: ORIGIN,
    username: session?.user?.username,
    methods: methods,
  };
}
