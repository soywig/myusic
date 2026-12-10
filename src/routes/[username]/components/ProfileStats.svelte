<script lang="ts">
  type ProfileStat = {
    icon?: string;
    lead?: string;
    main: string;
    trail?: string;
  };
  const { stats }: { stats: ProfileStat[] } = $props();
</script>

<div
  class="items-center mt-8 px-8 py-4 border border-dashed border-current/30 rounded grid grid-cols-2 xl:flex gap-x-8 gap-y-6"
>
  {#each stats as item}
    <div class="flex items-center gap-3">
      {#if item.icon}
        <span class="material-symbols-outlined">{item.icon}</span>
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
