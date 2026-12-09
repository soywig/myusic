<script lang="ts">
  import type { Snippet } from "svelte";

  const {
    title,
    icon,
    mode = "dark",
    children,
  }: {
    title: string;
    icon?: string;
    mode?: "light" | "dark";
    children?: Snippet;
  } = $props();
</script>

<div
  class="border {mode === 'light'
    ? 'bg-white/80 text-black border-black/20'
    : 'bg-black/20 text-white border-white/20'} rounded p-4 shadow"
>
  <div class="flex items-center justify-between">
    <span class="font-label case-label text-sm">{title}</span>
    {#if icon}
      <span class="material-symbols-outlined">{icon}</span>
    {/if}
  </div>
  {#if children}
    <div class="mt-4">
      {@render children()}
    </div>
  {/if}
</div>
