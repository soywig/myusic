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
  class="w-full sm:w-fit items-center mt-8 px-12 py-4 border border-dashed border-white/40 rounded flex flex-col sm:grid-cols-2 md:flex md:flex-row lg:grid xl:flex gap-12"
>
  {#each stats as item}
    <div class="flex items-center gap-3">
      {#if item.icon}
        <span class="material-symbols-outlined">{item.icon}</span>
      {/if}
      <div class="flex flex-col font-mono">
        {#if item.lead}
          <span class="text-sm uppercase">{item.lead}</span>
        {/if}
        <span class="text-xl">{item.main}</span>
        {#if item.trail}
          <span class="text-sm uppercase">{item.trail}</span>
        {/if}
      </div>
    </div>
  {/each}
</div>
