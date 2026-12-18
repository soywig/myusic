import { error, redirect } from "@sveltejs/kit";

export const GET = async ({ url }) => {
  // requests from multi-scrobbler have an unknown api key, a user-defined callback, and usually have no token
  // requests from webscrobbler to both last.fm and libre.fm have a known api key, no callback, and a token
  const searchParams = url.searchParams;
  if (
    !searchParams.has("api_key") &&
    !searchParams.has("cb") &&
    !searchParams.has("token")
  ) {
    error(400, "not a last.fm/libre.fm auth request");
  }
  redirect(302, `/i/connect/lfm${url.search}`);
};
