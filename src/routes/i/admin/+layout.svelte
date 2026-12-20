<script lang="ts">
  import { authClient } from "#lib/auth.ts";
  import { page } from "$app/state";
  import {
    IconArrowBackUp,
    IconSettings,
    IconUsers,
  } from "@tabler/icons-svelte-runes";
  import type { Component } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import Button from "../../[username]/components/Button.svelte";
  const { data, children } = $props();

  const session = authClient.useSession();
  const adminUsername = $derived($session.data?.user.username);

  const _darkMode = new MediaQuery("prefers-color-scheme: dark");
  const darkMode = $derived(_darkMode.current);

  $effect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  });

  type Panel = {
    path: string;
    icon: Component<any>;
    title: string;
  };

  const panels: Panel[] = $derived([
    {
      path: `/${adminUsername}`,
      icon: IconArrowBackUp,
      title: "Back to Your Profile",
    },
    {
      path: "/i/admin",
      icon: IconSettings,
      title: "General",
    },
    {
      path: "/i/admin/users",
      icon: IconUsers,
      title: "Users",
    },
  ]);
</script>

<svelte:head>
  <title>Admin</title>
</svelte:head>

<div
  class="bg-white dark:bg-neutral-950 text-black dark:text-neutral-50 flex-col-reverse w-full min-h-dvh flex sm:flex-row"
>
  <nav
    class="bg-neutral-50 dark:bg-neutral-900 border-current/5
      fixed inset-x-0 bottom-0 z-50 flex flex-row justify-around border p-2
      sm:static m-2 sm:w-3xs sm:flex-col sm:justify-start rounded-lg"
  >
    <h1 class="hidden sm:block text-4xl font-medium mt-1 mb-3 ml-2 font-stretch-expanded">
      Manager
    </h1>
    {#snippet panelSnippet(panel: Panel)}
      <Button
        icon={panel.icon}
        href={panel.path}
        variant={page.route.id === panel.path ? "primary" : "borderless"}
        class="w-full sm:justify-start sm:text-start max-sm:flex-col max-sm:[&_svg]:mr-0 max-sm:[&_svg]:not-first-of-type:mb-1 max-sm:py-2 max-sm:first-of-type:[&_span]:hidden"
      >
        <span class="">{panel.title}</span>
      </Button>
    {/snippet}
    {#each panels as panel}
      {@render panelSnippet(panel)}
    {/each}
  </nav>
  <main class="flex-1 flex flex-col min-w-0 pb-20 sm:pb-0">
    {@render children()}
  </main>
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
