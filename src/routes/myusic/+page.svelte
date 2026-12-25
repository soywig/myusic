<script lang="ts">
  import desktopScreenshot from "#lib/assets/desktop-screenshot.webp";
  import mobileScreenshot from "#lib/assets/mobile-screenshot.webp";
  import { authClient } from "#lib/auth.ts";
  import Button from "#lib/components/Button.svelte";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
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
    <div class="w-full max-w-360 mx-auto px-6">
      <div class="flex flex-col items-start sm:items-center text-start sm:text-center">
        <ul class="font-mono uppercase flex text-start sm:text-center justify-start sm:justify-center flex-wrap gap-x-8 gap-y-2 mt-4 mb-2 text-sm lg:text-base">
          <li>customizable</li>
          <li>free</li>
          <li>self-hostable</li>
          <li>listenbrainz-compatible</li>
          <li><s>pretty</s> (or not)</li>
        </ul>
        <h1 class="font-stretch-expanded text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-extrabold text-start sm:text-center">
          track your tracks,<br />
          own your stats,<br />
          share your myusic.
        </h1>
        <div class="flex flex-col sm:flex-row gap-2 w-full sm:w-fit sm:gap-4 my-8">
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
              Sign up on {page.url.hostname}
            </Button>
          {/if}

          <Button
            href="https://github.com/soywig/myusic#host-your-instance"
            target="_blank"
            icon={IconServer}
          >
            Host Your Own Instance
          </Button>
          <Button icon={IconDice5} onclick={onLucky}>I'm Feeling Lucky</Button>
        </div>
      </div>
      <div class="screenshot-container perspective-midrange w-full flex justify-center overflow-y-clip">
        <img
          src={mobileScreenshot}
          alt="Screenshot of Myusic"
          class="sm:hidden rotate-x-6 rounded shadow-2xl w-8/10"
        />
        <img
          src={desktopScreenshot}
          alt="Screenshot of Myusic"
          class="hidden sm:block rotate-x-12 w-3/4"
        />
      </div>
    </div>
  </div>
  <footer class="bg-neutral-100 dark:bg-neutral-900 px-4 py-8 shadow-lg z-10">
    <ul
      class="text-current/80 text-sm font-mono flex flex-col sm:flex-row justify-center items-center gap-x-8 gap-y-4 [&_a]:underline [&_a]:hover:text-current/80 [&_a]:transition-colors"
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
