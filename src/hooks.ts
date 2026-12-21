import type { Reroute } from "@sveltejs/kit/hooks";

export const reroute: Reroute = async ({ url, fetch }) => {
  if (url.pathname !== "/") return;

  const response = await fetch("/api/default-page");
  if (!response.ok) throw new Error("Could not load the default page");

  return response.text();
};
