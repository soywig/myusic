<script lang="ts">
  import type { Component, Snippet } from "svelte";

  const {
    title,
    icon: Icon,
    opaque = false,
    shadow = true,
    class: className,
    children,
  }: {
    title: string;
    icon?: Component<any>;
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
    {#if Icon}
      <Icon stroke={1.5} />
    {/if}
  </div>
  {#if children}
    <div class="mt-4">
      {@render children()}
    </div>
  {/if}
</div>
