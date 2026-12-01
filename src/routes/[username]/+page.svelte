<script lang="ts">
  import { untrack } from "svelte";
  import type { PageProps } from "./$types";
  import Header from "./components/Header.svelte";
  import Item from "./components/Item.svelte";
  import ProfileCard from "./components/ProfileCard.svelte";
  import ProfileStats from "./components/ProfileStats.svelte";
  const { params, data }: PageProps = $props();
  const isSignUpEnabled = false;

  let nowListening = $state(untrack(() => data.nowListening ?? null));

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

<div class="w-full min-h-screen">
  <div
    class="bg-[linear-gradient(#120845,#2D14AB)] text-white/95 min-h-fit h-screen flex flex-col"
  >
    <Header {isSignUpEnabled} />
    <div class="flex-1 px-6">
      <div
        class="w-full max-w-360 h-full mx-auto grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-6"
      >
        <div class=""></div>
        <div class="pb-12">
          <div class="flex flex-col items-center">
            <div class="@container overflow-clip flex justify-center w-full">
              <h1
                class="text-[10em] text-center font-black font-stretch-extra-expanded"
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
                  artUrl=""
                  title={data.recentListens[0].trackName}
                  subtitle={data.recentListens[0].artistName}
                  size="lg"
                />
              </ProfileCard>
              {:else}
              <ProfileCard title="Most Recent Listen" mode="dark" icon="graphic_eq">
                <div class="flex flex-col gap-4">
                  <p class="text-sm text-center opacity-50 select-none">
                    This user hasn't logged any listens yet. Once they do, their most recent listen will appear here.
                  </p>
                </div>
              </ProfileCard>
            {/if}
            <ProfileCard title="Current Obsession" icon="cyclone">
              <div class="flex flex-col gap-4">
                <Item artUrl="" title="Title" subtitle="Artist" size="lg" />
              </div>
            </ProfileCard>
            <ProfileCard title="November in Myusic" icon="arrow_forward"
            ></ProfileCard>
            <ProfileCard
              title="2025 in Myusic"
              icon="arrow_forward"
              mode="light"
            ></ProfileCard>
          </div>
        </div>
      </div>
    </div>
  </div>
  <div class="px-6">
    <div class="w-full max-w-360 mx-auto"></div>
  </div>
</div>
