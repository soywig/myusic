<script lang="ts">
  import KeySettings from "./sections/KeySettings.svelte";

  import ProfileInfoSettings from "./sections/ProfileInfoSettings.svelte";

  import { authClient } from "#lib/auth.ts";
  import type { ColorSet, UserFontPrefs } from "#lib/theme.ts";
  import ColorSettings from "./sections/ColorSettings.svelte";
  import DangerousSettings from "./sections/DangerousSettings.svelte";
  import FontSettings from "./sections/FontSettings.svelte";
  import LoginSettings from "./sections/LoginSettings.svelte";

  const { close }: { close: () => void } = $props();

  let session = authClient.useSession();

  let displayName = $state(
    $session.data?.user?.name === $session.data?.user?.username
      ? ""
      : $session.data?.user?.name,
  );
  let username = $state($session.data?.user.username ?? undefined);

  let bio = $state($session.data?.user?.bio);

  let colorSet: ColorSet = $state({
    mode: "auto",
    primary: "#120845",
    secondary: "sameHue",
    text: "auto",
  });

  let apiKeys: {
    id: string;
    name?: string;
    createdAt?: number;
  }[] = $state([]);

  let fontPrefs: UserFontPrefs = $state({
    headings: {
      font: null,
      case: undefined,
    },
    body: {
      font: null,
      case: undefined,
    },
    labels: {
      font: null,
      case: undefined,
    },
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
  class="w-full h-[calc(100%-2rem)] overflow-y-auto bg-white dark:bg-gray-950 text-black dark:text-gray-50 rounded-t-lg mt-8"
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
    <ProfileInfoSettings bind:username bind:displayName bind:bio />
    <ColorSettings
      bind:colorSet
      displayName={displayName || username || "User"}
    />
    <FontSettings bind:fontPrefs />
    <LoginSettings />
    <DangerousSettings />
  </div>
</div>
