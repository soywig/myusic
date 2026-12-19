<script lang="ts">
  import { authClient } from "#lib/auth.ts";
  import { getReadableTextColor } from "#lib/color.ts";
  import AnimatedWaveform from "#lib/components/AnimatedWaveform.svelte";
  import Auth from "#lib/components/Auth.svelte";
  import Modal from "#lib/components/Modal.svelte";
  import type { ListenHistoryItem } from "#lib/listen-history.ts";
  import type { ProfilePeriod } from "#lib/profile.ts";
  import { accentFor, secondaryColorFor, textColorFor } from "#lib/theme.ts";
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import {
    IconClock,
    IconDisc,
    IconHeart,
    IconHistory,
    IconLaurelWreath,
    IconLoader2,
    IconMicrophone2,
    IconMusic,
    IconSpiral,
  } from "@tabler/icons-svelte-runes";
  import { find as findLinks } from "linkifyjs";
  import { untrack } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import type { PageProps } from "./$types";
  import ActivityGrid from "./components/ActivityGrid.svelte";
  import Header from "./components/Header.svelte";
  import Item from "./components/Item.svelte";
  import PfpDiscDecoration from "./components/PfpDiscDecoration.svelte";
  import ProfileCard from "./components/ProfileCard.svelte";
  import ProfileStats from "./components/ProfileStats.svelte";
  import ProfileSettings from "./components/settings/ProfileSettings.svelte";
  const { params, data }: PageProps = $props();
  const isSignUpEnabled = $derived(data.publicGlobals.signUpsEnabled);

  let authModal = $state(false);
  let authModalType = $state<"signIn" | "signUp">("signIn");
  let userSettingsModal = $state(false);
  let nowListening = $state(untrack(() => data.nowListening ?? null));

  function linkifyBio(bio: string) {
    const segments: { text: string; href?: string }[] = [];
    let lastIndex = 0;

    for (const link of findLinks(bio, "url", { defaultProtocol: "https" })) {
      segments.push({ text: bio.slice(lastIndex, link.start) });
      let href: string | undefined;

      try {
        const url = new URL(link.href);
        if (url.protocol === "http:" || url.protocol === "https:") {
          href = url.href;
        }
      } catch {}

      segments.push({
        text: link.value,
        href,
      });
      lastIndex = link.end;
    }

    segments.push({ text: bio.slice(lastIndex) });
    return segments;
  }

  type ListenView = Omit<ListenHistoryItem, "listenedAt"> & {
    listenedAt: Date;
  };

  let lovedTrackIds = $derived(data.lovedTracks);

  const recentListens = $derived(
    data.recentListens.map(({ listenedAt, ...item }) => ({
      ...item,
      listenedAt: new Date(listenedAt),
    })),
  );

  async function toggleLovedTrack(trackId: number) {
    const wasLoved = lovedTrackIds.includes(trackId);

    try {
      const response = await fetch(
        `/api/user/${encodeURIComponent(params.username)}/loved-tracks`,
        {
          method: wasLoved ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ trackId }),
        },
      );
      if (!response.ok) {
        return;
      }

      if (wasLoved) {
        lovedTrackIds = lovedTrackIds.filter((id) => id !== trackId);
      } else {
        lovedTrackIds = [...new Set([...lovedTrackIds, trackId])];
      }
    } catch (error) {
      console.error("Error toggling loved track:", error);
    }
  }

  const session = authClient.useSession();
  const userIsPageOwner = $derived(
    $session.data?.user.username === params.username,
  );

  const pageTitle = $derived(
    data.theme.fonts.body.case === "uppercase"
      ? `${data.displayName}'S MYUSIC`
      : data.theme.fonts.body.case === "lowercase"
        ? `${data.displayName}'s myusic`
        : `${data.displayName}'s Myusic`,
  );

  const periodOptions = new Map<ProfilePeriod, string>([
    [1, "Last 24 hours"],
    [7, "Last 7 days"],
    [30, "Last 30 days"],
    [90, "Last 90 days"],
    [180, "Last 180 days"],
    [365, "Last 365 days"],
    ["all", "All time"],
  ]);

  let hoveredDays: ProfilePeriod | null = $state(null);

  const theme = $derived(data.theme);
  const secondary = $derived(
    secondaryColorFor(theme.colors.primary, theme.colors.secondary)[1],
  );
  const background = $derived(
    theme.colors.secondary === "solid"
      ? theme.colors.primary
      : `linear-gradient(180deg in oklch, ${secondaryColorFor(theme.colors.primary, theme.colors.secondary)})`,
  );
  const foreground = $derived(
    textColorFor(theme.colors.primary, theme.colors.text) ??
      textColorFor(theme.colors.primary, "auto"),
  );
  const darkMode = $derived(
    theme.colors.mode === "dark" ||
      (theme.colors.mode === "auto" &&
        new MediaQuery("(prefers-color-scheme: dark)").current),
  );
  const backgroundIsDark = $derived(
    getReadableTextColor(data.theme.colors.primary) === "#ffffff",
  );
  const accent = $derived(accentFor(theme.colors.primary));

  $effect(() => {
    const source = new EventSource(
      `/api/user/${params.username}/now-listening`,
    );

    source.onmessage = (event) => {
      nowListening = JSON.parse(event.data);
    };

    return () => source.close();
  });

  $effect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  });

  let olderListens = $derived<ListenView[]>((data.recentListens, []));
  let doneScanningListens = $derived((data.recentListens, false));
  let loadingListens = $state(false);

  async function loadMore() {
    const oldest = recentListens.at(-1);
    const last = olderListens.at(-1) ?? oldest;
    if (loadingListens || doneScanningListens || !last) return;
    loadingListens = true;

    try {
      const ts = Math.floor(last.listenedAt.getTime() / 1000);
      const res = await fetch(
        `/api/user/${encodeURIComponent(params.username)}/listens?count=20&max_ts=${ts}`,
      );
      if (!res.ok) return;
      const {
        count,
        listens,
      }: { count: number; listens: ListenHistoryItem[] } = await res.json();

      doneScanningListens = count < 20;
      olderListens = [
        ...olderListens,
        ...listens.map(({ listenedAt, ...item }) => ({
          ...item,
          listenedAt: new Date(listenedAt),
        })),
      ];
    } finally {
      loadingListens = false;
    }
  }

  function onVisible(node: HTMLElement) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) loadMore();
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }

  const LIMIT = $session.data?.user ? 20000 : 200;
  const allListens = $derived([...recentListens, ...olderListens]);
  const shownListens = $derived(
    $session.data ? allListens : allListens.slice(0, LIMIT),
  );
  const reachedCap = $derived(!$session.data && allListens.length >= LIMIT);

  const dayOf = (d: Date) =>
    new Date(d).toLocaleDateString(undefined, { dateStyle: "full" });

  const clamp = (n: number, min: number, max: number) =>
    Math.min(max, Math.max(min, n));

  const len = $derived([...data.displayName].length);
  const t = $derived(clamp((20 - len) / 16, 0, 1)); // 1 = short name, 0 = long

  const dNameWidth = $derived(45 + t * 90); // 45 -> 135
  const dNameWeight = $derived(100 + t * 700); // 100 -> 800

  let hero: Element;

  $effect(() => {
    const root = document.documentElement;
    const io = new IntersectionObserver(([entry]) => {
      for (const c of ["bg-white", "dark:bg-neutral-950"])
        root.classList.toggle(c, !entry.isIntersecting);
    });
    io.observe(hero);

    return () => {
      io.disconnect();
      root.classList.remove("bg-white", "dark:bg-neutral-950");
    };
  });

  const oobColor = $derived(
    /^#([0-9a-f]{3}){1,2}$/i.test(
      secondaryColorFor(theme.colors.primary, theme.colors.secondary)[0],
    ) && secondaryColorFor(theme.colors.primary, theme.colors.secondary)[0],
  );
</script>

<svelte:head>
  <title>{pageTitle}</title>
  <meta
    name="description"
    content="{data.totalListens} listens since {data.joined.toLocaleDateString(
      'en-US',
      { month: 'long', year: 'numeric' },
    )} • {data.bio}"
  />
  {#if oobColor}
    {@html `<style>html { --oob-color: ${oobColor}; }</style>`}
  {/if}
  <meta
    property="og:url"
    content={`${page.url.origin}/${encodeURIComponent(params.username)}`}
  />
  <meta property="og:type" content="website" />
  <meta property="og:title" content={pageTitle} />
  <meta
    property="og:description"
    content="{data.totalListens} listens since {data.joined.toLocaleDateString(
      'en-US',
      { month: 'long', year: 'numeric' },
    )} • {data.bio}"
  />
  <meta
    property="og:image"
    content={`${page.url.origin}/${encodeURIComponent(params.username)}/og.png`}
  />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta property="twitter:domain" content={page.url.hostname} />
  <meta
    property="twitter:url"
    content={`${page.url.origin}/${encodeURIComponent(params.username)}`}
  />
  <meta name="twitter:title" content={pageTitle} />
  <meta
    name="twitter:description"
    content="{data.totalListens} listens since {data.joined.toLocaleDateString(
      'en-US',
      { month: 'long', year: 'numeric' },
    )} • {data.bio}"
  />
  <meta
    name="twitter:image"
    content={`http://${page.url.hostname}/${encodeURIComponent(params.username)}/og.png`}
  />
</svelte:head>

<div
  class={["w-full min-h-dvh"]}
  style={[
    `--user-primary: ${theme.colors.primary}`,
    `--user-secondary: ${secondary}`,
    `--user-background: ${background}`,
    `--user-foreground: ${foreground}`,
    `--user-accent: ${accent}`,
    `--user-font-heading: var(--${theme.fonts.headings.font ?? "font-sans"})`,
    `--user-font-body: var(--${theme.fonts.body.font ?? "font-sans"})`,
    `--user-font-label: var(--${theme.fonts.labels.font ?? "font-mono"})`,
    `--user-case-heading: ${theme.fonts.headings.case ?? "none"}`,
    `--user-case-body: ${theme.fonts.body.case ?? "none"}`,
    `--user-case-label: ${theme.fonts.labels.case ?? "uppercase"}`,
  ].join(";")}
>
  <div
    bind:this={hero}
    class="[background:var(--user-background)] text-foreground border-foreground fill-foreground min-h-fit h-dvh lg:max-h-288 flex flex-col overflow-x-hidden"
  >
    <Header
      {isSignUpEnabled}
      onOpenAdmin={() => {
        goto("/i/admin");
      }}
      onOpenAuth={(modalType) => {
        authModalType = modalType;
        authModal = true;
      }}
      onOpenUserSettings={() => {
        userSettingsModal = true;
      }}
    />
    <div class="flex-1 px-4 sm:px-6">
      <div
        class="w-full max-w-360 h-full mx-auto grid grid-cols-1 lg:grid-cols-[2fr_3fr] lg:gap-6 pb-12"
      >
        <div class="flex items-center lg:pb-12">
          <PfpDiscDecoration coverImageUrl={data.pfpUrl} />
        </div>
        <div class="lg:pb-12 my-auto z-10">
          <div class="flex flex-col items-center">
            <div class="@container text-nowrap flex justify-center w-full">
              <h1
                class="font-heading text-[min(10rem,17cqi)]/snug text-center"
                style={theme.fonts.headings.font
                  ? "font-weight:900"
                  : `font-stretch:${dNameWidth}%; font-weight:${dNameWeight}`}
              >
                {data.displayName}
              </h1>
            </div>
            <ProfileStats
              stats={[
                {
                  lead: "Since",
                  main: new Date(data.joined).toLocaleDateString(),
                },
                {
                  icon: IconMusic,
                  main: data.totalListens.toLocaleString(),
                  trail: "listens logged",
                },
                {
                  icon: IconMicrophone2,
                  main: data.totalArtists.toLocaleString(),
                  trail: "artists logged",
                },
                {
                  icon: IconHeart,
                  main: lovedTrackIds.length.toLocaleString(),
                  trail: "loved tracks",
                },
              ]}
            />
          </div>
          <div class="my-8 mx-4 sm:mx-8">
            <p class="font-body whitespace-pre-line">
              {#each linkifyBio(data.bio) as segment}
                {#if segment.href}
                  <a
                    href={segment.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="underline"
                  >
                    {segment.text}
                  </a>
                {:else}
                  {segment.text}
                {/if}
              {/each}
            </p>
          </div>
          <div
            class={[
              "grid grid-cols-1 sm:grid-cols-2 gap-4",
              backgroundIsDark ? "dark" : "light",
            ]}
          >
            {#if nowListening}
              <ProfileCard
                title="Now Listening"
                opaque
                shadow={backgroundIsDark}
                icon={AnimatedWaveform}
                class={backgroundIsDark ? "light" : "dark"}
              >
                <Item
                  artUrl={nowListening.artUrl}
                  title={nowListening.title}
                  subtitle={nowListening.artist}
                  trackId={nowListening.trackId}
                  loved={lovedTrackIds.includes(nowListening.trackId)}
                  onToggleLove={userIsPageOwner ? toggleLovedTrack : undefined}
                  size="lg"
                />
              </ProfileCard>
            {:else if recentListens.length > 0}
              <ProfileCard
                title="Most Recent Listen"
                shadow={backgroundIsDark}
                icon={IconClock}
              >
                <Item
                  artUrl={recentListens[0].artUrl}
                  title={recentListens[0].scrobble.title}
                  subtitle={recentListens[0].scrobble.artist}
                  trackId={recentListens[0].trackId}
                  loved={lovedTrackIds.includes(recentListens[0].trackId)}
                  onToggleLove={userIsPageOwner ? toggleLovedTrack : undefined}
                  size="lg"
                />
              </ProfileCard>
            {:else}
              <ProfileCard title="Most Recent Listen" icon={IconClock}>
                <div class="flex flex-col gap-4">
                  <p
                    class="text-sm text-center opacity-50 select-none m-4 mt-2"
                  >
                    {#if userIsPageOwner}
                      You haven't logged any listens yet. Once you do, your most
                      recent listen will appear here.
                    {:else}
                      This user hasn't logged any listens yet. Once they do,
                      their most recent listen will appear here.
                    {/if}
                  </p>
                </div>
              </ProfileCard>
            {/if}
            {#if data.obsession}
              <ProfileCard
                title="Current Obsession"
                icon={IconSpiral}
                shadow={backgroundIsDark}
              >
                <div class="flex flex-col gap-4">
                  <Item
                    artUrl={data.obsession.album?.artUrl ??
                      data.obsession.track.artUrl ??
                      undefined}
                    title={data.obsession.track.title}
                    subtitle={data.obsession.track.artistCredit}
                    size="lg"
                  />
                </div>
              </ProfileCard>
            {:else}
              <ProfileCard
                title="Top Track"
                icon={IconLaurelWreath}
                shadow={backgroundIsDark}
              >
                {@const track = data.topTracks?.keys().next().value}
                <div class="flex flex-col gap-4">
                  {#if track}
                    <Item
                      artUrl={track.album?.artUrl ??
                        track.track.artUrl ??
                        undefined}
                      title={track.track.title}
                      subtitle={track.track.artistCredit}
                      trackId={track.track.id}
                      loved={lovedTrackIds.includes(track.track.id)}
                      onToggleLove={userIsPageOwner
                        ? toggleLovedTrack
                        : undefined}
                      size="lg"
                    />
                  {:else}
                    <p
                      class="text-sm text-center opacity-50 select-none m-4 mt-2"
                    >
                      {#if userIsPageOwner}
                        You haven't logged any listens yet. Once you do, your
                        top track will appear here.
                      {:else}
                        This user hasn't logged any listens yet. Once they do,
                        their top track will appear here.
                      {/if}
                    </p>
                  {/if}
                </div>
              </ProfileCard>
            {/if}
          </div>
        </div>
      </div>
    </div>
  </div>
  <div
    class="px-4 sm:px-6 bg-white dark:bg-neutral-950 shadow-[0_-1px_3px_rgb(0_0_0/0.1)]"
    style="<box-shadow-position>: 0 0;"
  >
    <div class="w-full max-w-360 mx-auto">
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pt-6">
        <div
          class="col-span-full bg-white dark:bg-black/20 text-black dark:text-white border border-current/10 rounded p-4 shadow-xs"
        >
          <div class="flex justify-end items-center mb-4 font-label text-sm">
            <select
              value={data.selectedDays}
              onchange={(e) =>
                goto(`?days=${e.currentTarget.value}`, { reset: false })}
              class="lg:hidden"
            >
              {#each periodOptions as option}
                <option value={option[0]}>{option[1]}</option>
              {/each}
            </select>
            <ul class="hidden lg:flex flex-row-reverse gap-4">
              {#each periodOptions as option}
                <a
                  href="?days={option[0]}"
                  data-sveltekit-reset="false"
                  onclick={() => {
                    hoveredDays = null;
                  }}
                  onmouseenter={() => {
                    hoveredDays = option[0];
                  }}
                  onmouseleave={() => {
                    hoveredDays = null;
                  }}
                  class="{data.selectedDays === option[0]
                    ? 'text-current'
                    : 'text-current/50 hover:text-current/60'} hover:underline underline-offset-8 decoration-2 cursor-pointer select-none transition-colors"
                >
                  {option[1]}
                </a>
              {/each}
            </ul>
          </div>
          <ActivityGrid days={data.activity} {hoveredDays} />
        </div>
        <ProfileCard title="Top Artists" icon={IconMicrophone2}>
          <div class="flex flex-col gap-4 min-h-64">
            {#if data.topArtists && data.topArtists.size > 0}
              {#each [...data.topArtists].slice(0, 3) as [artist, listenCount], index}
                <Item
                  artUrl={artist.pfpUrl ?? undefined}
                  title={artist.name}
                  subtitle="{listenCount} listens"
                  lead={(index + 1).toString()}
                  size="lg"
                ></Item>
              {/each}
              {#each [...data.topArtists].slice(3, 10) as [artist, listenCount], index}
                <Item
                  artUrl={artist.pfpUrl ?? undefined}
                  title={artist.name}
                  subtitle="{listenCount} listens"
                  lead={(index + 4).toString()}
                ></Item>
              {/each}
            {:else}
              <p
                class="text-sm text-center opacity-50 select-none p-2 pb-1 m-auto"
              >
                {#if userIsPageOwner}
                  You haven't logged any listens yet. Once you do, your top
                  artists will appear here.
                {:else}
                  This user hasn't logged any listens yet. Once they do, their
                  top artists will appear here.
                {/if}
              </p>
            {/if}
          </div>
        </ProfileCard>
        <ProfileCard title="Top Albums" icon={IconDisc}>
          <div class="flex flex-col gap-4 min-h-64">
            {#if data.topAlbums && data.topAlbums.size > 0}
              {#each [...data.topAlbums].slice(0, 3) as [albumSummary, listenCount], index}
                <Item
                  artUrl={albumSummary.album.artUrl ?? undefined}
                  title={albumSummary.album.title}
                  subtitle="{albumSummary.artist.name} · {listenCount} listens"
                  lead={(index + 1).toString()}
                  size="lg"
                ></Item>
              {/each}
              {#each [...data.topAlbums].slice(3, 10) as [albumSummary, listenCount], index}
                <Item
                  artUrl={albumSummary.album.artUrl ?? undefined}
                  title={albumSummary.album.title}
                  subtitle="{albumSummary.artist.name} · {listenCount} listens"
                  lead={(index + 4).toString()}
                ></Item>
              {/each}
            {:else}
              <p
                class="text-sm text-center opacity-50 select-none p-2 pb-1 m-auto"
              >
                {#if userIsPageOwner}
                  You haven't logged any listens yet. Once you do, your top
                  albums will appear here.
                {:else}
                  This user hasn't logged any listens yet. Once they do, their
                  top albums will appear here.
                {/if}
              </p>
            {/if}
          </div>
        </ProfileCard>
        <ProfileCard title="Top Tracks" icon={IconMusic}>
          <div class="flex flex-col gap-4 min-h-64">
            {#if data.topTracks && data.topTracks.size > 0}
              {#each [...data.topTracks].slice(0, 3) as [trackSummary, listenCount], index}
                <Item
                  title={trackSummary.track.title}
                  subtitle="{trackSummary.track
                    .artistCredit} · {listenCount} listens"
                  lead={(index + 1).toString()}
                  artUrl={trackSummary.album?.artUrl ??
                    trackSummary.track.artUrl ??
                    undefined}
                  trackId={trackSummary.track.id}
                  loved={lovedTrackIds.includes(trackSummary.track.id)}
                  onToggleLove={userIsPageOwner ? toggleLovedTrack : undefined}
                  size="lg"
                ></Item>
              {/each}
              {#each [...data.topTracks].slice(3, 10) as [trackSummary, listenCount], index}
                <Item
                  title={trackSummary.track.title}
                  subtitle="{trackSummary.track
                    .artistCredit} · {listenCount} listens"
                  lead={(index + 4).toString()}
                  artUrl={trackSummary.album?.artUrl ??
                    trackSummary.track.artUrl ??
                    undefined}
                  trackId={trackSummary.track.id}
                  loved={lovedTrackIds.includes(trackSummary.track.id)}
                  onToggleLove={userIsPageOwner ? toggleLovedTrack : undefined}
                ></Item>
              {/each}
            {:else}
              <p
                class="text-sm text-center opacity-50 select-none p-2 pb-1 m-auto"
              >
                {#if userIsPageOwner}
                  You haven't logged any listens yet. Once you do, your top
                  tracks will appear here.
                {:else}
                  This user hasn't logged any listens yet. Once they do, their
                  top tracks will appear here.
                {/if}
              </p>
            {/if}
          </div>
        </ProfileCard>
        <div
          class="@container col-span-full place-self-center w-full max-w-4xl"
        >
          <ProfileCard
            title="Recent Listens"
            icon={IconHistory}
            class="rounded-b-none border-b-0"
          >
            <div class="flex flex-col gap-4 min-h-96">
              {#if recentListens.length > 0}
                {#each shownListens as listen, i}
                  {@const day = dayOf(listen.listenedAt)}

                  {#if i === 0 || day !== dayOf(shownListens[i - 1].listenedAt)}
                    <h3
                      class="font-label text-xs text-current/50 border-b border-current/30 pb-2 case-label"
                    >
                      {day}
                    </h3>
                  {/if}

                  <Item
                    title={listen.scrobble.title}
                    subtitle="{listen.scrobble.artist} · {new Date(
                      listen.listenedAt,
                    ).toLocaleTimeString(undefined, { timeStyle: 'short' })}"
                    artUrl={listen.artUrl}
                    trackId={listen.trackId}
                    loved={lovedTrackIds.includes(listen.trackId)}
                    onToggleLove={userIsPageOwner
                      ? toggleLovedTrack
                      : undefined}
                  />
                {/each}
                {#if !doneScanningListens}
                  {#key olderListens.length}
                    <div
                      class="flex justify-center text-center"
                      {@attach onVisible}
                    >
                      {#if loadingListens}
                        <IconLoader2 class="animate-spin" stroke={1.5} />
                      {/if}
                    </div>
                  {/key}
                {/if}
                {#if reachedCap && isSignUpEnabled}
                  <p
                    class="mx-auto my-8 text-sm text-current/50 text-center select-none"
                  >
                    Log in to see the full history.
                  </p>
                {/if}
              {:else}
                <p
                  class="text-sm text-center opacity-50 select-none p-2 pb-8 max-w-md m-auto"
                >
                  {#if userIsPageOwner}
                    You haven't logged any listens yet. Once you do, your recent
                    listens will appear here.
                  {:else}
                    This user hasn't logged any listens yet. Once they do, their
                    recent listens will appear here.
                  {/if}
                </p>
              {/if}
            </div>
          </ProfileCard>
        </div>
      </div>
    </div>
    <Modal bind:show={authModal}>
      <Auth
        bind:modalType={authModalType}
        signUpEnabled={isSignUpEnabled}
        close={() => {
          authModal = false;
        }}
      />
    </Modal>
    {#if userIsPageOwner}
      <Modal bind:show={userSettingsModal} fullscreen>
        <ProfileSettings
          close={() => {
            userSettingsModal = false;
          }}
        />
      </Modal>
    {/if}
  </div>
</div>
