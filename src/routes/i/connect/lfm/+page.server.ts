import { auth } from "#lib/server/auth.ts";
import { error, redirect } from "@sveltejs/kit";
import { pfpUrl } from "../../../[username]/pfp";

export const load = async ({ request, url }) => {
  const searchParams = url.searchParams;

  const apiKey = searchParams.get("api_key");
  const callback = searchParams.get("cb");
  const token = searchParams.get("token");

  if (!apiKey && !callback && !token) {
    error(400, "Bad Request");
  }

  const session = await auth.api.getSession({ headers: request.headers });
  const user = session?.user;

  if (!user) {
    error(401, "Unauthorized");
  }

  return {
    host: callback ? new URL(callback).host : null,
    username: user.username ?? user.email,
    userImage: pfpUrl(user),
    searchParams: {
      apiKey: apiKey,
      callback: callback,
      token: token,
    },
  };
};

export const actions = {
  allow: async ({ request, url }) => {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) error(401, "Unauthorized");

    const callback = url.searchParams.get("cb");
    const token = url.searchParams.get("token");

    if (callback) {
      // TODO: implement requests with a callback
    }

    if (token) {
      // TODO: implement requests with a token
    }

    error(501, "Not Yet Implemented");
  },
  deny: async ({ url }) => {
    const cb = url.searchParams.get("cb");
    redirect(303, cb ?? "/");
  },
};
