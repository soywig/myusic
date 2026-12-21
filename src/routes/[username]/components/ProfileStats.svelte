<script lang="ts">
  import type { Component } from "svelte";

  type ProfileStat = {
    icon?: Component<any>;
    lead?: string;
    main: string;
    trail?: string;
  };
  const { stats }: { stats: ProfileStat[] } = $props();
</script>

<div
  class="items-center mt-8 px-8 py-4 border border-dashed border-current/30 rounded grid grid-cols-1 xs:grid-cols-2 xl:flex gap-x-8 gap-y-6"
>
  {#each stats as item}
    {const Icon = $derived(item.icon)}
    <div class="flex items-center gap-3">
      {#if item.icon}
        <Icon stroke={1.5} class="shrink-0" />
      {/if}
      <div class="flex flex-col font-label">
        {#if item.lead}
          <span class="text-sm case-label">{item.lead}</span>
        {/if}
        <span class="text-xl">{item.main}</span>
        {#if item.trail}
          <span class="text-sm case-label">{item.trail}</span>
        {/if}
      </div>
    </div>
  {/each}
</div>
