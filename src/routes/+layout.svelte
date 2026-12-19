<script lang="ts">
  import favicon from "#lib/assets/favicon.svg";
  import monaSansMono from "#lib/assets/fonts/MonaSansMonoVF[wdth,wght].woff2?url";
  import monaSans from "#lib/assets/fonts/MonaSansVF[wdth,wght,opsz,ital].woff2?url";
  import { onNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import type { LayoutProps } from "./$types";
  import "./layout.css";

  let { children }: LayoutProps = $props();

  const transitions: Record<string, string> = {
    "/i/connect": "pop",
    "/[username]": "pop",
  };

  onNavigate((navigation) => {
    const name = transitions[navigation.to?.route.id ?? ""];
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
  <link rel="preload" href={monaSans} as="font" type="font/woff2" crossorigin="anonymous" />
  <link rel="preload" href={monaSansMono} as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

{@render children()}
