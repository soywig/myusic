<script lang="ts">
  import favicon from "#lib/assets/favicon.svg";
  import { page } from '$app/state';
  import type { LayoutProps } from "./$types";
  import "./layout.css";

  let { children }: LayoutProps = $props();
</script>

<svelte:head>
  <link rel="icon" href={page.data.favicon ?? favicon} />
</svelte:head>

{@render children()}
