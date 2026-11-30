<script lang="ts">
  import type { Snippet } from "svelte";

  const { children, class: classProp }: { children: Snippet; class?: string } =
    $props();
</script>

<div class={` ${classProp || ""}`}>
  {@render children?.()}
</div>
