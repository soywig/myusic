<script lang="ts">
  import Pager from "#lib/components/Pager.svelte";
  import { enhance } from "$app/forms";
  import { page } from "$app/state";
  import { IconCheck, IconLink, IconX } from "@tabler/icons-svelte-runes";
  import { prefersReducedMotion } from "svelte/motion";
  import { MediaQuery } from "svelte/reactivity";
  import { fly } from "svelte/transition";
  import Button from "../../../[username]/components/Button.svelte";
  import type { PageProps } from "./$types";

  const { data }: PageProps = $props();

  const query = $derived(page.url.searchParams.toString());

  const _darkMode = new MediaQuery("prefers-color-scheme: dark");
  const darkMode = $derived(_darkMode.current);

  $effect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  });
</script>

<svelte:head>
  <title>Grant Access to Your Myusic Account</title>
</svelte:head>

<div
  class="flex justify-center items-center w-full min-h-dvh h-fit p-6 pt-12 bg-neutral-50 dark:bg-neutral-950"
>
  <div
    class="flex flex-col w-full max-w-md p-4 bg-neutral-100 dark:bg-neutral-900 rounded border border-current/5 shadow-xs"
    in:fly={{ y: 24, duration: prefersReducedMotion.current ? 0 : 200 }}
    out:fly={{ y: -24, duration: prefersReducedMotion.current ? 0 : 200 }}
  >
    <Pager current={0} pages={new Map([[0, prompt]])} />
  </div>
</div>

{#snippet prompt()}
  <div>
    <header>
      <IconLink size={48} stroke={1.5} class="ms-1 mb-2" />
      <h1 class="text-4xl font-stretch-expanded font-medium wrap-anywhere">
        Grant Access to Your Myusic Account?
      </h1>
    </header>
    <div class="px-2 py-6">
      <div
        class="bg-neutral-200 dark:bg-neutral-800 border border-current/5 rounded w-full grid grid-cols-[auto_1fr] font-mono text-sm shadow-xs -rotate-1"
      >
        <div
          class="relative px-4 py-2 uppercase after:absolute after:right-0 after:top-1/4 after:h-1/2 after:w-px after:bg-current/30"
        >
          Service
        </div>
        <div
          class={[
            "px-4 py-2 border-b border-black/5 dark:border-white/5 wrap-break-word",
            !data.host && "italic text-current/60 uppercase",
          ]}
        >
          {data.host?.replaceAll(".", ".\u200B") || "Unknown service"}
        </div>
        <div
          class="relative px-4 py-2 uppercase after:absolute after:right-0 after:top-1/4 after:h-1/2 after:w-px after:bg-current/30"
        >
          Account
        </div>
        <div class="px-4 py-2">{data.username}</div>
        <img
          class="w-16 h-16 absolute -right-6 -bottom-6 border-4 rounded border-white dark:border-gray-300 rotate-x-6 -rotate-y-12 rotate-z-3 rotate-1 shadow-lg"
          src={data.userImage}
          alt={`${data.username}'s profile picture`}
        />
      </div>
    </div>
    <form
      method="POST"
      class="flex justify-center gap-3 w-full max-w-64 mx-auto *:flex-1"
      use:enhance={() =>
        ({ update }) =>
          update({ reset: false })}
    >
      <Button type="submit" formaction="?/deny&{query}" icon={IconX}>
        Deny
      </Button>
      <Button type="submit" formaction="?/allow&{query}" icon={IconCheck}>
        Allow
      </Button>
    </form>
  </div>
{/snippet}

<style>
  :root {
    --user-accent: var(--color-indigo-600);
    --oob-color: var(--color-neutral-50);
  }

  @media (prefers-color-scheme: dark) {
    :root {
      --oob-color: var(--color-neutral-950);
    }
  }
</style>
