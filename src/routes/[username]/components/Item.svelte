<script lang="ts">
  import Button from "#lib/components/Button.svelte";
  import { IconHeart, IconHeartFilled } from "@tabler/icons-svelte-runes";

  const {
    artUrl,
    lead,
    title,
    subtitle,
    size = "md",
    trackId,
    loved = false,
    onToggleLove,
  }: {
    artUrl?: string;
    lead?: string;
    title: string;
    subtitle: string;
    size?: "md" | "lg" | "xl";
    trackId?: number;
    loved?: boolean;
    onToggleLove?: (trackId: number) => void;
  } = $props();
</script>

<div class="@container flex group relative">
  {#if lead}
    <p class="font-label w-[2ch] text-sm flex-none mr-4 my-auto text-right opacity-50">{lead}</p>
  {/if}
  {#if artUrl}
    <div
      role="img"
      aria-label="Album Art"
      style={`--cover-image-url: url(${artUrl})`}
      class="{size === 'md'
        ? 'w-12 h-12'
        : size === 'lg'
          ? 'w-18 h-18 @2xs:w-24 @2xs:h-24'
          : 'w-32 h-32'} aspect-square mr-4 shadow bg-white rounded-xs rotate-x-12 rotate-y-6 rotate-z-3 self-center bg-cover bg-center cover-lightened"
    ></div>
  {/if}
  <div class={size === "md" ? "my-auto" : ""}>
    <h3
      class="{size === 'md'
        ? 'text-base font-body'
        : size === 'lg'
          ? 'text-xl @2xs:text-2xl font-heading'
          : 'text-2xl @2xs:text-3xl font-heading'} font-medium line-clamp-2"
    >
      {title}
    </h3>
    <p class="text-sm font-body line-clamp-2">{subtitle}</p>
  </div>
  {#if trackId !== undefined && onToggleLove}
    <Button
      variant="borderless"
      icon={loved ? IconHeartFilled : IconHeart}
      iconSize={20}
      aria-label={loved ? "Unlove track" : "Love track"}
      aria-pressed={loved}
      onclick={() => onToggleLove(trackId)}
      class={[
        "ml-auto self-center p-1.5",
        !loved &&
          "opacity-0 group-hover:opacity-40 focus-visible:opacity-100 pointer-coarse:opacity-40",
      ]}
    />
  {:else if loved}
    <span class="ml-auto self-center p-1.5" role="img" aria-label="Loved track">
      <IconHeartFilled size={20} aria-hidden="true" />
    </span>
  {/if}
</div>
