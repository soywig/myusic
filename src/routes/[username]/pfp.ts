import type { User } from "#lib/server/auth.ts";
import { createHash } from "node:crypto";

export function pfpUrl(user: User): string {
  return ["twitter", "github"].includes(user.pfpSource)
    ? `https://unavatar.io/${user.pfpSource}/${user.username}?fallback=https://avatar.vercel.sh/${user.username}?size=256`
    : "steam" === user.pfpSource
      ? `https://unavatar.io/steam/id/${user.username}?fallback=https://avatar.vercel.sh/${user.username}?size=256`
      : "gravatar" === user.pfpSource
        ? getGravatarUrl(user.email)
        : `https://avatar.vercel.sh/${user.username}?size=256`;
}

function getGravatarUrl(email: string): string {
  const emailHash = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");

  return `https://gravatar.com/avatar/${emailHash}?s=1024&d=identicon`;
}
