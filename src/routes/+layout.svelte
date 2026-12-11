<script lang="ts">
  import favicon from "#lib/assets/favicon.svg";
  import type { LayoutProps } from "./$types";
  import "./layout.css";

  let { children }: LayoutProps = $props();

  const importedIcons = [
    "music_note",
    "face",
    "favorite",
    "graphic_eq",
    "cyclone",
    "arrow_forward",
    "schedule",
    "album",
    "close",
    "edit",
    "logout",
    "content_copy",
    "link",
    "chevron_left",
    "chevron_right",
    "alternate_email",
    "key",
    "close_small",
    "leaderboard",
    "progress_activity",
  ];
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
	<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&icon_names={importedIcons.join(',')}" />
</svelte:head>

{@render children()}
