<script lang="ts">
  import favicon from "#lib/assets/favicon.svg";
  import { onNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import type { LayoutProps } from "./$types";
  import "./layout.css";

  let { children }: LayoutProps = $props();

  const transitions: Record<string, string> = {
    "/i/connect": "pop",
    "/[username]": "fade",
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
</svelte:head>

{@render children()}
