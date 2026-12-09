<script lang="ts">
  import type { Snippet } from "svelte";
  let {
    title,
    titleClass,
    children,
  }: { title: string; titleClass?: string; children?: Snippet } = $props();
</script>

<section>
  <header>
    <h2 class="text-xl font-medium {titleClass} mt-6 mb-4">{title}</h2>
  </header>
  {@render children?.()}
</section>
