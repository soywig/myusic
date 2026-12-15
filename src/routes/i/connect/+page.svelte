<script lang="ts">
  import { authClient } from "#lib/auth.ts";
  import { goto } from "$app/navigation";
  import {
    IconBrandLastfm,
    IconBrandMetabrainz,
    IconBrandSpotify,
    IconCopy,
    IconLoader2,
  } from "@tabler/icons-svelte-runes";
  import { prefersReducedMotion } from "svelte/motion";
  import { MediaQuery } from "svelte/reactivity";
  import { fly } from "svelte/transition";
  import Button from "../../[username]/components/Button.svelte";
  import type { PageProps } from "./$types";

  const { data }: PageProps = $props();

  const icons = {
    lastfm: IconBrandLastfm,
    metabrainz: IconBrandMetabrainz,
    spotify: IconBrandSpotify,
  };

  const _darkMode = new MediaQuery("prefers-color-scheme: dark");
  const darkMode = $derived(_darkMode.current);

  type Step = "method" | "key";

  let currentStep = $state<Step>("method");
  let selectedMethod = $state<(typeof data.methods)[number]["id"] | null>(null);
  let apiKey = $state<string | null>(null);
  let requestedApiKey = $state(false);

  let direction = $state(1);

  $effect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  });

  const prevStep = $derived<Step | null>(
    currentStep === "key" ? "method" : null,
  );

  const nextStep = $derived<Step | null>(
    currentStep === "method" ? "key" : null,
  );

  $effect(() => {
    if (currentStep === "key") {
      if (apiKey === null && requestedApiKey === false) {
        requestApiKey();
      }
    }
  });

  async function requestApiKey() {
    requestedApiKey = true;
    const { data, error } = await authClient.apiKey.create({});
    if (error) {
      console.error("Failed to generate API key", error);
      return;
    }
    apiKey = data.key;
  }
</script>

<div
  class="flex justify-center items-center w-full min-h-dvh h-fit p-6 pt-12 bg-neutral-50 dark:bg-neutral-950"
>
  <div
    class="flex flex-col w-full max-w-5xl p-4 bg-neutral-100 dark:bg-neutral-900 rounded border border-current/5 shadow-xs"
  >
    <header class="mb-4">
      <h1 class="text-4xl font-medium font-stretch-expanded mb-1">
        Connect a Client
      </h1>
      <p class="text-sm text-current/80">
        Connecting to Myusic as <a
          class="underline decoration-dotted hover:decoration-solid"
          href={`/${data.username}`}
        >
          {data.username}
        </a>. Choose a connection method.
      </p>
    </header>
    <main class="grid overflow-x-clip">
      {#key currentStep}
        <div
          class="col-start-1 row-start-1 min-w-0"
          in:fly={{
            x: 24 * direction,
            duration: prefersReducedMotion.current ? 0 : 200,
          }}
          out:fly={{
            x: -24 * direction,
            duration: prefersReducedMotion.current ? 0 : 200,
          }}
        >
          {#if currentStep === "method"}
            {@render methodStep()}
          {:else}
            {@render keyStep(
              selectedMethod === "listenbrainz" ? "ListenBrainz" : "Last.fm",
            )}
          {/if}
        </div>
      {/key}
    </main>
    <footer class="flex flex-row justify-between mt-4">
      <Button
        onclick={() => {
          if (prevStep) {
            direction = -1;
            currentStep = prevStep;
          } else {
            history.back();
          }
        }}
      >
        {prevStep ? "Back" : "Cancel"}
      </Button>
      <Button
        variant="primary"
        disabled={selectedMethod === null}
        onclick={() => {
          if (nextStep) {
            direction = 1;
            currentStep = nextStep;
          } else {
            goto(`/${data.username}`);
          }
        }}
      >
        {nextStep ? "Next" : "Finish"}
      </Button>
    </footer>
  </div>
</div>

{#snippet methodStep()}
  <div class="flex flex-col md:flex-row gap-3">
    {#each data.methods as method}
      {@const Icon = icons[method.icon]}
      <button
        class={[
          "border p-4 border-current/10 rounded flex flex-col items-start flex-1 text-left cursor-pointer hover:bg-current/2.5 transition-all disabled:hover:bg-transparent disabled:opacity-40 disabled:cursor-auto",
          selectedMethod === method.id && "inset-ring-2",
        ]}
        onclick={() => {
          selectedMethod = method.id;
        }}
        disabled={!method.available}
      >
        <Icon size={48} stroke={1.25} />
        <h3 class="text-lg font-semibold my-2">{method.name}</h3>
        <p class="text-sm text-current/80">
          {method.description}
          {#if method.learnWhy}
            <span class="">Learn why.</span>
          {/if}
        </p>
      </button>
    {/each}
  </div>
{/snippet}

{#snippet keyStep(platform: string)}
  <div class="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm p-4">
    <div class="flex flex-col">
      <h4
        class="bg-current/5 p-2 w-5 box-content text-center font-medium text-md select-none opacity-80 rounded-full mb-3"
      >
        1
      </h4>
      <p class="text-current/90">
        In your client, look for the option to connect {platform} or compatible services.
      </p>
    </div>
    <div class="flex flex-col">
      <h4
        class="bg-current/5 p-2 w-5 box-content text-center font-medium text-md select-none opacity-80 rounded-full mb-3"
      >
        2
      </h4>
      <p class="mb-3 text-current/90">
        On the API URL or Endpoint field, enter this instance.
      </p>
      {@render copyField(data.instance)}
      <p class="text-current/60 mt-3 text-xs">
        Some clients may hide that option behind a “Use Custom Instance” option,
        “Local Instance” option or one of a similar name. Some others might not
        have this option at all. Unfortunately, those clients are incompatible
        with Myusic.
      </p>
    </div>
    <div class="flex flex-col">
      <h4
        class="bg-current/5 p-2 w-5 box-content text-center font-medium text-md select-none opacity-80 rounded-full mb-3"
      >
        3
      </h4>
      <p class="mb-3 text-current/90">
        On the Token/Key field, paste the following:
      </p>
      {@render copyField(apiKey)}
      <p class="my-3 text-current/90">
        You might get asked about your username too:
      </p>
      {@render copyField(data.username)}
    </div>
  </div>
{/snippet}

{#snippet copyField(text: string | null)}
  <button
    class="group text-start bg-neutral-200 dark:bg-neutral-800 hover:not-disabled:bg-neutral-300 dark:hover:not-disabled:bg-neutral-700 px-4 py-2 rounded border border-current/5 overflow-hidden font-mono relative not-disabled:cursor-pointer transition-all active:not-disabled:scale-99 active:not-disabled:bg-green-200 active:not-disabled:dark:bg-green-800 disabled:opacity-50"
    onclick={() => {
      if (text) {
        try {
          navigator.clipboard.writeText(text);
        } catch (error) {
          console.error("Failed to copy API key", error);
          window.prompt("Copy your new API key:", text);
        }
      }
    }}
    disabled={text === null}
  >
    <div class="select-none">
      {#if text}
        {text}
      {:else}
        <IconLoader2
          size={20}
          stroke={1.8}
          class="animate-spin opacity-50 -ml-1"
        />
      {/if}
    </div>
    <div
      class="absolute right-0 top-0 bottom-0 py-auto pl-9 pr-2 flex justify-center items-center bg-linear-to-r from-transparent to-50% to-neutral-200 dark:to-neutral-800 group-hover:group-not-disabled:to-neutral-300 dark:group-hover:group-not-disabled:to-neutral-700 group-active:group-not-disabled:to-green-200 dark:group-active:group-not-disabled:to-green-800 transition-colors"
    >
      <IconCopy size={20} stroke={1.8} />
    </div>
  </button>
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
