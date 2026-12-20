<script lang="ts">
  import favicon from "#lib/assets/favicon.svg";
  import monaSansMono from "#lib/assets/fonts/MonaSansMonoVF[wdth,wght].woff2?url";
  import monaSans from "#lib/assets/fonts/MonaSansVF[wdth,wght,opsz,ital].woff2?url";
  import { onNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import type { LayoutProps } from "./$types";
  import "./layout.css";

  let { children }: LayoutProps = $props();

  const transitions = [
    { from: "/[username]", to: "/i/admin", name: "pop" },
    { to: "/[username]", name: "pop" },
    { to: "/i/connect", name: "pop" },
  ];

  const matches = (
    p: string | RegExp | undefined,
    id: string | null | undefined,
  ) => p === undefined || (typeof p === "string" ? p === id : p.test(id ?? ""));

  onNavigate((navigation) => {
    const name = transitions.find(
      (r) =>
        matches(r.from, navigation.from?.route.id) &&
        matches(r.to, navigation.to?.route.id),
    )?.name;

    if (!name || !document.startViewTransition) return;

    document.documentElement.dataset.transition = name;

    return new Promise((resolve) => {
      const vt = document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
      vt.finished.finally(() => {
        delete document.documentElement.dataset.transition;
      });
    });
  });
</script>

<svelte:head>
  <link rel="icon" href={page.data.favicon ?? favicon} />
  <link
    rel="preload"
    href={monaSans}
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />
  <link
    rel="preload"
    href={monaSansMono}
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />
</svelte:head>

{@render children()}
