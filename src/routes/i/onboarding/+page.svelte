<script lang="ts">
  import Pager from "#lib/components/Pager.svelte";
  import { enhance } from "$app/forms";
  import { PinInput, REGEXP_ONLY_DIGITS } from "bits-ui";
  import { MediaQuery } from "svelte/reactivity";
  import Button from "../../[username]/components/Button.svelte";
  import TextField from "../../[username]/components/settings/TextField.svelte";

  const { form } = $props();

  const _darkMode = new MediaQuery("prefers-color-scheme: dark");
  const darkMode = $derived(_darkMode.current);

  $effect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  });
</script>

<svelte:head>
  <title>It works!</title>
</svelte:head>

<div
  class="bg-neutral-50 dark:bg-neutral-950 text-black dark:text-neutral-50 flex items-center justify-center w-full min-h-dvh"
>
  <div
    class="bg-neutral-100 dark:bg-neutral-900 p-4 border border-current/5 rounded w-full max-w-sm"
  >
    <Pager
      current={form?.successCreating ? 1 : 0}
      pages={new Map([
        [0, account],
        [1, globals],
      ])}
    />
  </div>
</div>

{#snippet account()}
  <header>
    <h1 class="text-4xl font-stretch-expanded font-medium">It works!</h1>
    <p class="my-3 text-sm">
      Quick, create your admin account (and check your terminal and logs, your
      setup code should be somewhere around there.)
    </p>
    <form
      method="POST"
      action="?/createAccount"
      class="flex flex-col gap-3"
      use:enhance={() =>
        ({ update }) =>
          update({ reset: false })}
    >
      <TextField name="username" id="username" placeholder="username" />
      <TextField name="email" id="email" placeholder="email" />
      <TextField
        type="password"
        name="password"
        id="password"
        placeholder="password"
      />
      <TextField
        type="password"
        name="confirmPassword"
        id="confirmPassword"
        placeholder="confirm password"
      />
      {#if form?.errors && "confirmPassword" in form.errors}
        <p class="text-red-500 text-xs">
          {form.errors.confirmPassword}
        </p>
      {/if}
      <label for="verification" class="text-sm font-medium -mb-1">
        Setup Code
      </label>
      <PinInput.Root
        name="verification"
        inputId="verification"
        maxlength={6}
        pattern={REGEXP_ONLY_DIGITS}
        class="flex w-full gap-2.5"
      >
        {#snippet children({ cells })}
          {#each cells as cell}
            <PinInput.Cell
              {cell}
              class="flex-1 rounded border border-current/30 py-3 text-center text-3xl font-mono data-active:ring-1 ring-accent outline-none data-active:border-accent"
            >
              {cell.char ?? "\u00a0"}
            </PinInput.Cell>
          {/each}
        {/snippet}
      </PinInput.Root>
      {#if form?.errors && "verification" in form?.errors}
        <p class="text-red-500 text-xs">{form?.errors?.verification}</p>
      {/if}
      {#if form?.errors && "general" in form?.errors}
        <p class="text-red-500 text-xs">{form?.errors?.general}</p>
      {/if}
      <Button type="submit" variant="primary" class="self-end mt-2">
        Verify Ownership & Create Account
      </Button>
    </form>
  </header>
{/snippet}

{#snippet globals()}
  <header>
    <h1 class="text-4xl font-stretch-expanded font-medium">Myusic is on!</h1>
    <p class="my-3 text-sm">
      Before setting up your profile, take a minute to set up some global
      settings for this instance.
    </p>
    <form
      method="POST"
      action="?/globals"
      class="flex flex-col gap-4"
      use:enhance={() =>
        ({ update }) =>
          update({ reset: false })}
    >
      <TextField
        label="Default Page"
        name="defaultPage"
        id="defaultPage"
        placeholder="/"
        value={form?.user?.name
          ? `/${encodeURIComponent(form?.user?.name.toLowerCase())}`
          : "/"}
      />
      <div class="flex w-full items-center justify-between max-w-sm">
        <label for="signUpsEnabled" class="text-sm font-medium">
          Enable Future Sign Ups
        </label>
        <input
          type="checkbox"
          name="signUpsEnabled"
          id="signUpsEnabled"
          class="accent-accent"
          checked={true}
        />
      </div>
      <Button type="submit" variant="primary" class="self-end">
        Apply & Set Up Profile
      </Button>
    </form>
  </header>
{/snippet}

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
