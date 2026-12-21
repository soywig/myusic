<script lang="ts">
  import { authClient } from "#lib/auth.ts";
  import Button from "#lib/components/Button.svelte";
  import { defaultTheme, type UserTheme } from "#lib/theme.ts";
  import { goto, invalidate } from "$app/navigation";
  import type { ApiKey } from "@better-auth/api-key/client";
  import { IconX } from "@tabler/icons-svelte-runes";
  import { onMount } from "svelte";
  import { fly } from "svelte/transition";
  import ColorSettings from "./sections/ColorSettings.svelte";
  import DangerousSettings from "./sections/DangerousSettings.svelte";
  import FontSettings from "./sections/FontSettings.svelte";
  import ImportExportSettings from "./sections/ImportExportSettings.svelte";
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
  let canFeelLucky = $state($session.data?.user?.canFeelLucky ?? true);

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

    const isUsernameBeingChanged = unsavedChanges.username;

    const { error } = await authClient.updateUser({
      name: displayName || username,
      username: username,
      theme: JSON.stringify(theme),
      bio,
      pfpSource,
      canFeelLucky,
    });

    if (error) {
      console.error("Failed to update profile", error);
      return;
    }

    if (isUsernameBeingChanged) {
      goto(`/${username}`);
    } else {
      await invalidate("app:user");
    }
  }

  let apiKeys: {
    id: string;
    name?: string;
    createdAt?: number;
  }[] = $state([]);

  onMount(() => {
    void loadApiKeys();
  });

  async function loadApiKeys() {
    try {
      const { data, error } = await authClient.apiKey.list();
      if (error) {
        console.error("Failed to load API keys", error);
        return;
      }

      apiKeys = data.apiKeys.map((key: ApiKey) => ({
        id: key.id,
        name: key.name ?? undefined,
        createdAt: key.createdAt.getTime(),
      }));
    } catch (error) {
      console.error("Failed to load API keys", error);
    }
  }

  let unsavedChanges = $derived({
    displayName:
      displayName !==
      ($session.data?.user?.name === $session.data?.user?.username
        ? ""
        : $session.data?.user?.name),
    username: username !== $session.data?.user?.username,
    bio: bio !== $session.data?.user?.bio,
    pfpSource: pfpSource !== ($session.data?.user?.pfpSource ?? "gravatar"),
    canFeelLucky:
      canFeelLucky !== ($session.data?.user?.canFeelLucky ?? true),
    theme:
      JSON.stringify(theme) !==
      JSON.stringify(
        $session.data?.user?.theme
          ? JSON.parse($session.data.user.theme)
          : defaultTheme,
      ),
  });
  let areThereUnsavedChanges = $derived(
    Object.values(unsavedChanges).some((value) => value),
  );

  async function generateAndCopyApiKey() {
    try {
      const { data, error } = await authClient.apiKey.create({});
      if (error) {
        console.error("Failed to generate API key", error);
        return;
      }

      apiKeys = [
        {
          id: data.id,
          name: data.name ?? undefined,
          createdAt: data.createdAt.getTime(),
        },
        ...apiKeys,
      ];

      try {
        await navigator.clipboard.writeText(data.key);
      } catch (error) {
        console.error("Failed to copy API key", error);
        window.prompt("Copy your new API key:", data.key);
      }
    } catch (error) {
      console.error("Failed to generate API key", error);
    }
  }

  async function connectScrobbler() {
    goto("/i/connect");
  }

  async function deleteApiKey(id: string) {
    try {
      const { error } = await authClient.apiKey.delete({ keyId: id });
      if (error) {
        console.error("Failed to delete API key", error);
        return;
      }

      apiKeys = apiKeys.filter((key) => key.id !== id);
    } catch (error) {
      console.error("Failed to delete API key", error);
    }
  }
</script>

<div
  class="w-full h-[calc(100%-2rem)] overflow-y-auto bg-white dark:bg-black text-black dark:text-white/95 rounded-t-lg mt-8"
  style=""
>
  <div class="w-full max-w-3xl mx-auto p-4 sm:px-6 relative">
    <Button
      icon={IconX}
      variant="borderless"
      class="absolute top-4 right-4"
      onclick={close}
    />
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
      bind:canFeelLucky
    />
    <ColorSettings
      bind:colorSet
      displayName={displayName || username || "User"}
    />
    <FontSettings bind:fontPrefs />
    <LoginSettings />
    {#if $session.data?.user?.username}
      <ImportExportSettings username={$session.data.user.username} />
    {/if}
    <DangerousSettings />
  </div>
  {#if areThereUnsavedChanges}
    <div
      in:fly={{ y: 16, duration: 150 }}
      out:fly={{ y: 16, duration: 100 }}
      class="fixed flex flex-col sm:flex-row items-center justify-between bg-neutral-200 dark:bg-neutral-900 shadow p-2 rounded bottom-4 left-4 right-4 mx-auto w-[calc(100%-2rem)] max-w-3xl"
    >
      <p class="m-2 text-sm text-neutral-500 dark:text-neutral-400">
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
          onclick={applyChanges}
        >
          Apply Changes
        </Button>
      </div>
    </div>
  {/if}
</div>
