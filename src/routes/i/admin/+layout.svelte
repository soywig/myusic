<script lang="ts">
  import { MediaQuery } from "svelte/reactivity";
  const { data, children } = $props();

  const _darkMode = new MediaQuery("prefers-color-scheme: dark");
  const darkMode = $derived(_darkMode.current);

  $effect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  });

  let defaultPage = $derived(data.settings.defaultPage);
</script>

<svelte:head>
  <title>Admin</title>
</svelte:head>

<div class="bg-white min-h-dvh dark:bg-neutral-950">
  {@render children()}
</div>

<style>
  :root {
    --user-accent: var(--color-indigo-600);
    --oob-color: var(--color-white);
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --oob-color: var(--color-neutral-950);
    }
  }
</style>
