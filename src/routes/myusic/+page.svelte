<script lang="ts">
  import desktopScreenshot from "#lib/assets/desktop-screenshot.webp";
  import { authClient } from "#lib/auth.ts";
  import Button from "#lib/components/Button.svelte";
  import { goto } from "$app/navigation";
  import {
    IconDice5,
    IconExternalLink,
    IconServer,
  } from "@tabler/icons-svelte-runes";
  import { getContext } from "svelte";
  import Header from "../[username]/components/Header.svelte";

  const { onOpenAuth } = getContext<{
    onOpenAuth: (modalType: "signIn" | "signUp") => void;
  }>("header");

  const session = authClient.useSession();
  const signedInUser = $derived($session.data?.user);

  async function onLucky() {
    const response = await fetch("/api/random-profile");
    if (!response.ok) return;
    goto(await response.text());
  }
</script>

<svelte:head>
  <title>myusic: track your tracks, own your stats, share your myusic.</title>
</svelte:head>

<div class="flex flex-col min-h-fit h-dvh bg-white dark:bg-neutral-950">
  <Header />
  <div id="hero" class="w-full flex-1">
    <div class="w-full max-w-360 mx-auto">
      <div class="flex flex-col items-center text-center">
        <ul class="font-mono uppercase flex justify-center gap-8 mt-4 mb-2">
          <li>customizable</li>
          <li>free</li>
          <li>self-hostable</li>
          <li>listenbrainz-compatible</li>
          <li><s>pretty</s> (or not)</li>
        </ul>
        <h1 class="font-stretch-expanded text-9xl font-extrabold text-center">
          track your tracks, own your stats, share your myusic.
        </h1>
        <div class="flex gap-4 mt-8">
          {#if signedInUser?.username}
            <Button
              href={`/${signedInUser.username}`}
              icon={IconExternalLink}
              variant="primary"
            >
              Go to your page
            </Button>
          {:else}
            <Button variant="primary" onclick={() => onOpenAuth("signUp")}>
              Sign up on myusic.net
            </Button>
          {/if}

          <Button
            href="https://github.com/soywig/myusic#host-your-instance"
            icon={IconServer}
          >
            Host Your Own Instance
          </Button>
          <Button icon={IconDice5} onclick={onLucky}>I'm Feeling Lucky</Button>
        </div>
      </div>
      <div class="screenshot-container perspective-midrange w-full flex justify-center">
        <img
          src={desktopScreenshot}
          alt="Screenshot of Myusic"
          class="rotate-x-12 w-3/4"
        />
      </div>
    </div>
  </div>
  <footer class="bg-neutral-50 dark:bg-neutral-900 px-4 py-8">
    <ul
      class="text-current/80 text-sm font-mono flex justify-center gap-8 [&_a]:underline [&_a]:hover:text-current/80 [&_a]:transition-colors"
    >
      <li>(c) 2026 myusic</li>
      <li>
        handmade with :heart: by
        <a href="https://myusic.net/soywig">/soywig</a>
      </li>
      <li><a href="https://github.com/soywig/myusic">github</a></li>
    </ul>
  </footer>
</div>
