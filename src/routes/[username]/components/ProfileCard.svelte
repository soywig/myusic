<script lang="ts">
  import type { Snippet } from "svelte";

  const {
    title,
    icon,
    opaque = false,
    shadow = true,
    class: className,
    children,
  }: {
    title: string;
    icon?: string;
    opaque?: boolean;
    shadow?: boolean;
    class?: string;
    children?: Snippet;
  } = $props();
</script>

<div
  class={["border rounded p-4", opaque ? 'bg-white/80 text-black dark:bg-black/80 dark:text-white border-white/20' : 'bg-white/20 text-black dark:bg-black/20 dark:text-white border-black/10 dark:border-white/20', shadow && 'shadow-xs', className]}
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
