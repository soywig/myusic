<script lang="ts">
  import Button from "#lib/components/Button.svelte";
  import Pager from "#lib/components/Pager.svelte";
  import TextField from "#lib/components/TextField.svelte";
  import {
    IconArrowBackUp,
    IconCheck,
    IconHeart,
    IconHeartBroken,
    IconHeartFilled,
    IconSpiral,
    IconSpiralOff,
  } from "@tabler/icons-svelte-runes";
  import { DropdownMenu } from "bits-ui";
  import { fly } from "svelte/transition";

  const {
    artUrl,
    lead,
    title,
    subtitle,
    size = "md",
    trackId,
    loved = false,
    onToggleLove,
    obsessed = false,
    onMakeObsession,
  }: {
    artUrl?: string;
    lead?: string;
    title: string;
    subtitle: string;
    size?: "md" | "lg" | "xl";
    trackId?: number;
    loved?: boolean;
    onToggleLove?: (trackId: number) => void;
    obsessed?: boolean;
    onMakeObsession?: (
      obsessed: boolean,
      trackId: number,
      note?: string,
    ) => void;
  } = $props();

  let open = $state(false);
  let addingObsessionNote = $state(false);
</script>

<div class="@container flex group relative">
  {#if lead}
    <p
      class="font-label w-[2ch] text-sm flex-none mr-4 my-auto text-right opacity-50"
    >
      {lead}
    </p>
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
  {#if trackId !== undefined && onToggleLove && loved && onMakeObsession}
    <DropdownMenu.Root
      bind:open
      onOpenChange={() => (addingObsessionNote = false)}
    >
      <DropdownMenu.Trigger>
        {#snippet child({ props })}
          <Button
            {...props}
            variant="borderless"
            icon={IconHeartFilled}
            iconSize={20}
            aria-label="Loved track options"
            class="ml-auto self-center p-1.5"
          />
        {/snippet}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content side="left" align="start" forceMount>
          {#snippet child({ wrapperProps, props, open })}
            {#if open}
              <div {...wrapperProps}>
                <div
                  {...props}
                  transition:fly={{ x: -4, duration: 100 }}
                  class="z-50 mx-1 -my-1 bg-neutral-50/80 dark:bg-neutral-950/80 rounded-md border border-current/10 backdrop-blur-xs shadow-lg"
                >
                  <Pager
                    fit
                    current={addingObsessionNote ? 1 : 0}
                    pages={new Map([
                      [0, dropdownItems],
                      [1, noteEditor],
                    ])}
                  ></Pager>
                </div>
              </div>
            {/if}
          {/snippet}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  {:else if trackId !== undefined && onToggleLove}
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

{#snippet dropdownItems()}
  <div class="p-1">
    <DropdownMenu.Item onSelect={() => trackId && onToggleLove?.(trackId)}>
      <Button
        variant="borderless"
        icon={IconHeartBroken}
        class="place-self-stretch justify-start"
        disabled={obsessed}
      >
        Unlove Track
      </Button>
    </DropdownMenu.Item>
    {#if !obsessed}
      <DropdownMenu.Item
        closeOnSelect={false}
        onSelect={() => {
          addingObsessionNote = true;
        }}
      >
        <Button
          variant="borderless"
          icon={IconSpiral}
          class="place-self-stretch justify-start"
        >
          Make My Current Obsession
        </Button>
      </DropdownMenu.Item>
    {:else}
      <DropdownMenu.Item
        onSelect={() => trackId && onMakeObsession?.(false, trackId)}
      >
        <Button
          variant="borderless"
          icon={IconSpiralOff}
          class="place-self-stretch justify-start"
        >
          Remove Obsession
        </Button>
      </DropdownMenu.Item>
    {/if}
  </div>
{/snippet}

{#snippet noteEditor()}
  <div class="flex flex-col p-4">
    <!-- the handler only stops keys from reaching the menu -->
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <form
      onkeydown={(e) => {
        if (e.key !== "Escape") e.stopPropagation();
      }}
      onsubmit={(e) => {
        e.preventDefault();
        trackId && onMakeObsession?.(true, trackId, e.currentTarget.note.value);
        open = false;
      }}
    >
      <TextField
        name="note"
        label="Add a note…"
        placeholder="optional"
        maxlength={140}
        area
      />
      <div class="flex justify-between gap-2 mt-2">
        <Button
          variant="borderless"
          icon={IconArrowBackUp}
          onclick={(e) => {
            e.preventDefault();
            addingObsessionNote = false;
          }}
        ></Button>
        <Button type="submit" icon={IconCheck}>Done</Button>
      </div>
    </form>
  </div>
{/snippet}
