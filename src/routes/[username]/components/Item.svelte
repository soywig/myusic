<script lang="ts">
  const {
    artUrl,
    lead,
    title,
    subtitle,
    size = "md",
  }: {
    artUrl?: string;
    lead?: string;
    title: string;
    subtitle: string;
    size?: "md" | "lg" | "xl";
  } = $props();
</script>

<div class="flex">
  {#if lead}
    <p class="font-label w-[2ch] mr-4 my-auto text-right opacity-50">{lead}</p>
  {/if}
  {#if artUrl}
    <img
      src={artUrl}
      alt="Album Art"
      class="{size === 'md'
        ? 'w-12 h-12'
        : size === 'lg'
          ? 'w-24 h-24'
          : 'w-32 h-32'} aspect-square mr-4 shadow bg-white rounded-xs rotate-x-12 rotate-y-6 rotate-z-3"
    />
  {/if}
  <div class={size === "md" ? "my-auto" : ""}>
    <h3
      class="{size === 'md'
        ? 'text-base font-body'
        : size === 'lg'
          ? 'text-2xl font-heading'
          : 'text-3xl font-heading'} font-medium"
    >
      {title}
    </h3>
    <p class="text-sm font-body">{subtitle}</p>
  </div>
</div>
