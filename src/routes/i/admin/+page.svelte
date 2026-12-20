<script lang="ts">
  import { enhance } from "$app/forms";
  import { MediaQuery } from "svelte/reactivity";
  import Button from "../../[username]/components/Button.svelte";
  import TextField from "../../[username]/components/settings/TextField.svelte";
  const { data } = $props();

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
  <form
    method="POST"
    class="max-w-3xl mx-auto p-6"
    use:enhance={() =>
      ({ update }) =>
        update({ reset: false })}
  >
    <header class="flex justify-between items-end mt-6">
      <h1 class="text-4xl font-stretch-expanded font-medium">Admin</h1>
      <Button variant="primary" type="submit">Apply Changes</Button>
    </header>
    <main class="mt-4">
      <div class="flex flex-col w-full max-w-sm mb-4">
        <label for="defaultPage" class="font-medium text-sm mr-1 mb-1.5 block">
          Default Page
        </label>
        <select
          name="defaultPage"
          id="defaultPage"
          class="w-full max-w-sm border border-current/30 rounded px-2.75 py-1.25 font-sans text-sm outline-none focus:ring-1 focus:ring-accent focus:border-accent"
          bind:value={defaultPage}
        >
          <option value="user">User Page</option>
          <option value="about" disabled>About Page</option>
        </select>
      </div>
      {#if defaultPage === "user"}
        <TextField
          label="Default User Page"
          name="defaultUserPage"
          id="defaultUserPage"
          placeholder="e.g. soywig"
          bind:value={data.settings.defaultUserPage}
          class="mb-4"
        />
      {/if}
      <div class="flex w-full items-center justify-between max-w-sm mb-4">
        <label for="signUpsEnabled" class="text-sm font-medium">
          Enable Sign Ups
        </label>
        <input
          type="checkbox"
          name="signUpsEnabled"
          id="signUpsEnabled"
          class="accent-accent"
          bind:checked={data.settings.signUpsEnabled}
        />
      </div>
      <div class="flex w-full items-center justify-between max-w-sm mb-4">
        <label for="byokSpotifyEnabled" class="text-sm font-medium">
          Enable BYOK Spotify
        </label>
        <input
          type="checkbox"
          name="byokSpotifyEnabled"
          id="byokSpotifyEnabled"
          class="accent-accent"
          disabled
          bind:checked={data.settings.byokSpotifyEnabled}
        />
      </div>
      <div class="flex w-full items-center justify-between max-w-sm mb-4">
        <label for="imageCacheEnabled" class="text-sm font-medium">
          Enable Image Cache
        </label>
        <input
          type="checkbox"
          name="imageCacheEnabled"
          id="imageCacheEnabled"
          class="accent-accent"
          disabled
          bind:checked={data.settings.imageCacheEnabled}
        />
      </div>
      <div class="flex w-full items-center justify-between max-w-sm mb-4">
        <label for="userPfpsEnabled" class="text-sm font-medium">
          Enable User Custom Profile Pictures
        </label>
        <input
          type="checkbox"
          name="userPfpsEnabled"
          id="userPfpsEnabled"
          class="accent-accent"
          disabled
          bind:checked={data.settings.userPfpsEnabled}
        />
      </div>
    </main>
  </form>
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
