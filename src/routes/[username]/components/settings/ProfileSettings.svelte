<script lang="ts">
  import { authClient } from "#lib/auth.ts";
  import { defaultTheme, type UserTheme } from "#lib/theme.ts";
  import { invalidate } from "$app/navigation";
  import { fly } from "svelte/transition";
  import Button from "../Button.svelte";
  import ColorSettings from "./sections/ColorSettings.svelte";
  import DangerousSettings from "./sections/DangerousSettings.svelte";
  import FontSettings from "./sections/FontSettings.svelte";
  import KeySettings from "./sections/KeySettings.svelte";
  import LoginSettings from "./sections/LoginSettings.svelte";
  import ProfileInfoSettings from "./sections/ProfileInfoSettings.svelte";

  const { close }: { close: () => void } = $props();

  let session = authClient.useSession();

  let displayName = $state(
    $session.data?.user?.name === $session.data?.user?.username
      ? ""
      : $session.data?.user?.name,
  );
  let username = $state($session.data?.user.username ?? undefined);

  let bio = $state($session.data?.user?.bio);
  let pfpSource = $state($session.data?.user?.pfpSource ?? "gravatar");

  const initialTheme: UserTheme = $session.data?.user?.theme
    ? JSON.parse($session.data.user.theme)
    : defaultTheme;

  let colorSet = $state(initialTheme.colors);
  let fontPrefs = $state(initialTheme.fonts);

  let theme: UserTheme = $derived({
    colors: colorSet,
    fonts: fontPrefs,
  });

  async function applyChanges() {
  if (!$session.data?.user) return;

  const { error } = await authClient.updateUser({
    name: displayName || username,
    theme: JSON.stringify(theme),
    bio,
    pfpSource,
  });

  if (error) {
    console.error("Failed to update profile", error);
    return;
  }

  await invalidate("app:user");
  close();
}

  let apiKeys: {
    id: string;
    name?: string;
    createdAt?: number;
  }[] = $state([]);

  let areThereUnsavedChanges = $derived.by(() => {
    return (
      displayName !== ($session.data?.user?.name === $session.data?.user?.username
        ? ""
        : $session.data?.user?.name) ||
      bio !== $session.data?.user?.bio ||
      pfpSource !== ($session.data?.user?.pfpSource ?? "gravatar") ||
      JSON.stringify(theme) !==
        JSON.stringify(
          $session.data?.user?.theme
            ? JSON.parse($session.data.user.theme)
            : defaultTheme,
        )
    );
  });

  async function generateAndCopyApiKey() {
    // TODO: Implement API key generation and copying logic
    try {
      apiKeys.push({
        id: crypto.randomUUID(),
        createdAt: Date.now(),
      });
    } catch (error) {
      console.error("Failed to generate API key", error);
    }
  }

  async function connectScrobbler() {
    // TODO: Implement scrobbler connection logic
  }

  async function deleteApiKey(id: string) {
    apiKeys = apiKeys.filter((key) => key.id !== id);
  }
</script>

<div
  class="w-full h-[calc(100%-2rem)] overflow-y-auto bg-white dark:bg-black text-black dark:text-gray-50 rounded-t-lg mt-8"
  style=""
>
  <div class="w-full max-w-3xl mx-auto p-4 sm:px-6 relative">
    <button class="absolute top-2 right-2 p-2 cursor-pointer" onclick={close}>
      <span class="material-symbols-outlined">close</span>
    </button>
    <h1 class="text-4xl font-medium mt-12 mb-2 font-stretch-expanded">
      Edit Profile
    </h1>
    <KeySettings
      {apiKeys}
      onCopy={generateAndCopyApiKey}
      onConnect={connectScrobbler}
      onDelete={deleteApiKey}
    />
    <ProfileInfoSettings
      bind:username
      bind:displayName
      bind:bio
      bind:pfpSource
    />
    <ColorSettings
      bind:colorSet
      displayName={displayName || username || "User"}
    />
    <FontSettings bind:fontPrefs />
    <LoginSettings />
    <DangerousSettings />
  </div>
  {#if areThereUnsavedChanges}
    <div
      in:fly={{ y: 16, duration: 150 }}
      out:fly={{ y: 16, duration: 100 }}
      class="fixed flex flex-col sm:flex-row items-center justify-between bg-gray-200 dark:bg-neutral-900 shadow p-2 rounded bottom-4 left-4 right-4 mx-auto w-[calc(100%-2rem)] max-w-3xl"
    >
      <p class="m-2 text-sm text-gray-500 dark:text-gray-400">
        You have unsaved changes.
      </p>
      <div class="flex gap-2 w-full sm:w-auto">
        <Button
          variant="secondary"
          class="w-full sm:w-auto text-center"
          onclick={() => {
            close();
          }}
        >
          Discard Changes
        </Button>
        <Button
          variant="primary"
          class="w-full sm:w-auto text-center"
          onclick={() => {
            applyChanges();
            close();
          }}
        >
          Apply Changes
        </Button>
      </div>
    </div>
  {/if}
</div>
