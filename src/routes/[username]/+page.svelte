<script lang="ts">
  import Auth from "#lib/components/Auth.svelte";
  import Modal from "#lib/components/Modal.svelte";
  import { goto } from "$app/navigation";
  import { untrack } from "svelte";
  import type { PageProps } from "./$types";
  import ActivityGrid from "./components/ActivityGrid.svelte";
  import Header from "./components/Header.svelte";
  import Item from "./components/Item.svelte";
  import ProfileCard from "./components/ProfileCard.svelte";
  import ProfileStats from "./components/ProfileStats.svelte";
  import ProfileSettings from "./components/settings/ProfileSettings.svelte";
  const { params, data }: PageProps = $props();
  const isSignUpEnabled = true; // TODO: Make this configurable

  let authModal = $state(false);
  let authModalType = $state<"signIn" | "signUp">("signIn");
  let userSettingsModal = $state(false);
  let nowListening = $state(untrack(() => data.nowListening ?? null));

  const periodOptions = new Map([
    [1, "Last 24 hours"],
    [7, "Last 7 days"],
    [30, "Last 30 days"],
    [90, "Last 90 days"],
    [365, "Last 365 days"],
  ]);

  let hoveredDays: 1 | 7 | 30 | 90 | 365 | null = $state(null);

  $effect(() => {
    const source = new EventSource(
      `/api/user/${params.username}/now-listening`,
    );

    source.onmessage = (event) => {
      nowListening = JSON.parse(event.data);
    };

    return () => source.close();
  });
</script>

<div class="w-full min-h-dvh">
  <div
    class="bg-[linear-gradient(#120845,#2D14AB)] text-white/95 min-h-fit h-dvh lg:max-h-288 flex flex-col"
  >
    <Header
      {isSignUpEnabled}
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
        class="w-full max-w-360 h-full mx-auto grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-6 pb-16"
      >
        <div class=""></div>
        <div class="lg:pb-14 my-auto">
          <div class="flex flex-col items-center">
            <div class="@container overflow-clip flex justify-center w-full">
              <h1
                class="text-[10rem]/[1.2] text-center font-black font-stretch-extra-expanded"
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
                  icon: "music_note",
                  main: data.totalListens.toLocaleString(),
                  trail: "listens logged",
                },
                {
                  icon: "face",
                  main: data.totalArtists.toLocaleString(),
                  trail: "artists logged",
                },
                {
                  icon: "favorite",
                  main: data.totalLoved.toLocaleString(),
                  trail: "loved tracks",
                },
              ]}
            />
          </div>
          <div class="m-8 mx-0 sm:mx-8">
            <p class="font-serif">
              {data.bio}
            </p>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {#if nowListening}
              <ProfileCard title="Now Listening" mode="light" icon="graphic_eq">
                <Item
                  artUrl={nowListening.additional_info?.art_url}
                  title={nowListening.track_name}
                  subtitle={nowListening.artist_name}
                  size="lg"
                />
              </ProfileCard>
            {:else if data.recentListens.length > 0}
              <ProfileCard
                title="Most Recent Listen"
                mode="dark"
                icon="schedule"
              >
                <Item
                  artUrl={data.recentListens[0].additionalInfo?.art_url as
                    string | undefined}
                  title={data.recentListens[0].trackName}
                  subtitle={data.recentListens[0].artistName}
                  size="lg"
                />
              </ProfileCard>
            {:else}
              <ProfileCard
                title="Most Recent Listen"
                mode="dark"
                icon="graphic_eq"
              >
                <div class="flex flex-col gap-4">
                  <p class="text-sm text-center opacity-50 select-none">
                    This user hasn't logged any listens yet. Once they do, their
                    most recent listen will appear here.
                  </p>
                </div>
              </ProfileCard>
            {/if}
            <ProfileCard title="Current Obsession" icon="cyclone">
              <div class="flex flex-col gap-4">
                <Item artUrl="" title="Title" subtitle="Artist" size="lg" />
              </div>
            </ProfileCard>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="px-4 sm:px-6">
    <div class="w-full max-w-360 mx-auto">
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 my-6">
        <div
          class="col-span-full bg-black/20 text-white border border-white/20 rounded p-4 shadow"
        >
          <div class="flex justify-end items-center mb-4 font-mono text-sm">
            <select
              value={data.selectedDays}
              onchange={(e) =>
                goto(`?days=${e.currentTarget.value}`, { reset: false })}
              class="sm:hidden"
            >
              {#each periodOptions as option}
                <option value={option[0]}>{option[1]}</option>
              {/each}
            </select>
            <ul class="hidden sm:flex flex-row-reverse gap-4">
              {#each periodOptions as option}
                <a
                  href="?days={option[0]}"
                  data-sveltekit-reset="false"
                  onclick={() => {
                    hoveredDays = null;
                  }}
                  onmouseenter={() => {
                    hoveredDays = option[0] as 1 | 7 | 30 | 90 | 365;
                  }}
                  onmouseleave={() => {
                    hoveredDays = null;
                  }}
                  class="{data.selectedDays === option[0]
                    ? 'text-white'
                    : 'text-white/50 hover:text-white/60'} hover:underline underline-offset-8 decoration-2 cursor-pointer select-none transition-colors"
                >
                  {option[1]}
                </a>
              {/each}
            </ul>
          </div>
          <ActivityGrid days={data.activity} {hoveredDays} />
        </div>
        <ProfileCard title="Top Artists" icon="face">
          {#if data.topArtists}
            <div class="flex flex-col gap-4">
              {#each [...data.topArtists].slice(0, 3) as [artist, aListens], index}
                <Item
                  artUrl={artist.pfpUrl}
                  title={artist.name}
                  subtitle="{aListens.length} listens"
                  lead={(index + 1).toString()}
                  size="lg"
                ></Item>
              {/each}
              {#each [...data.topArtists].slice(3, 10) as [artist, aListens], index}
                <Item
                  artUrl={artist.pfpUrl}
                  title={artist.name}
                  subtitle="{aListens.length} listens"
                  lead={(index + 4).toString()}
                ></Item>
              {/each}
            </div>
          {/if}
        </ProfileCard>
        <ProfileCard title="Top Albums" icon="album">
          {#if data.topAlbums}
            <div class="flex flex-col gap-4">
              {#each [...data.topAlbums].slice(0, 3) as [album, aListens], index}
                <Item
                  artUrl={album.artUrl}
                  title={album.name}
                  subtitle="{album.artist} · {aListens.length} listens"
                  lead={(index + 1).toString()}
                  size="lg"
                ></Item>
              {/each}
              {#each [...data.topAlbums].slice(3, 10) as [album, aListens], index}
                <Item
                  artUrl={album.artUrl}
                  title={album.name}
                  subtitle="{album.artist} · {aListens.length} listens"
                  lead={(index + 4).toString()}
                ></Item>
              {/each}
            </div>
          {/if}
        </ProfileCard>
        <ProfileCard title="Top Tracks" icon="music_note">
          {#if data.topTracks}
            <div class="flex flex-col gap-4">
              {#each [...data.topTracks].slice(0, 3) as [track, tListens], index}
                <Item
                  title={track.trackName}
                  subtitle="{track.artistName} · {tListens} listens"
                  lead={(index + 1).toString()}
                  artUrl={track.artUrl}
                  size="lg"
                ></Item>
              {/each}
              {#each [...data.topTracks].slice(3, 10) as [track, tListens], index}
                <Item
                  title={track.trackName}
                  subtitle="{track.artistName} · {tListens} listens"
                  lead={(index + 4).toString()}
                  artUrl={track.artUrl}
                ></Item>
              {/each}
            </div>
          {/if}
        </ProfileCard>
        <div
          class="@container col-span-full place-self-center w-full max-w-4xl"
        >
          <ProfileCard title="Recent Listens" icon="schedule">
            <div class="flex flex-col gap-4">
              {#each data.recentListens as listen}
                <Item
                  title={listen.trackName}
                  subtitle="{listen.artistName} · {new Date(
                    listen.listenedAt,
                  ).toLocaleString(navigator.language, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}"
                  artUrl={listen.additionalInfo?.art_url as string | undefined}
                ></Item>
              {/each}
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
    <Modal bind:show={userSettingsModal} fullscreen>
      <ProfileSettings
        close={() => {
          userSettingsModal = false;
        }}
      />
    </Modal>
  </div>
</div>
