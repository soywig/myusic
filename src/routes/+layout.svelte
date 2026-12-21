<script lang="ts">
  import favicon from "#lib/assets/favicon.svg";
  import monaSansMono from "#lib/assets/fonts/MonaSansMonoVF[wdth,wght].woff2?url";
  import monaSans from "#lib/assets/fonts/MonaSansVF[wdth,wght,opsz,ital].woff2?url";
  import { authClient } from "#lib/auth.ts";
  import Auth from "#lib/components/Auth.svelte";
  import Modal from "#lib/components/Modal.svelte";
  import { accentFor, defaultTheme, secondaryColorFor, textColorFor } from "#lib/theme.ts";
  import { onNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import { setContext } from "svelte";
  import type { LayoutProps } from "./$types";
  import ProfileSettings from "./[username]/components/settings/ProfileSettings.svelte";
  import "./layout.css";

  let { params, children, data }: LayoutProps = $props();
  const session = authClient.useSession();

  const isSignUpEnabled = $derived(data.publicGlobals.signUpsEnabled);

  let authModal = $state(false);
  let authModalType = $state<"signIn" | "signUp">("signIn");
  let userSettingsModal = $state(false);

  const userIsPageOwner = $derived(
    $session.data?.user.username === params.username,
  );

  setContext("header", {
    onOpenAuth: (modalType: "signIn" | "signUp") => {
      authModalType = modalType;
      authModal = true;
    },
    onOpenUserSettings: () => {
      userSettingsModal = true;
    },
  });

  const theme = $derived(data.theme ?? defaultTheme);

  const secondary = $derived(
    secondaryColorFor(theme.colors.primary, theme.colors.secondary)[1],
  );
  const background = $derived(
    theme.colors.secondary === "solid"
      ? theme.colors.primary
      : `linear-gradient(180deg in oklch, ${secondaryColorFor(theme.colors.primary, theme.colors.secondary)})`,
  );
  const foreground = $derived(
    textColorFor(theme.colors.primary, theme.colors.text) ??
      textColorFor(theme.colors.primary, "auto"),
  );
  const accent = $derived(accentFor(theme.colors.primary));
  const oobColor = $derived(data.oobColor &&
    /^#([0-9a-f]{3}){1,2}$/i.test(
      secondaryColorFor(theme.colors.primary, theme.colors.secondary)[0],
    ) && secondaryColorFor(theme.colors.primary, theme.colors.secondary)[0]
  );

  const transitions = [
    { from: "/[username]", to: "/i/admin", name: "pop" },
    { to: "/[username]", name: "pop" },
    { to: "/i/connect", name: "pop" },
    { to: "/", name: "pop" },
    { to: "", name: "pop" }
  ];

  const matches = (
    p: string | RegExp | undefined,
    id: string | null | undefined,
  ) => p === undefined || (typeof p === "string" ? p === id : p.test(id ?? ""));

  onNavigate((navigation) => {
    const name = transitions.find(
      (r) =>
        matches(r.from, navigation.from?.route.id) &&
        matches(r.to, navigation.to?.route.id),
    )?.name;

    if (!name || !document.startViewTransition) return;

    document.documentElement.dataset.transition = name;

    return new Promise((resolve) => {
      const vt = document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
      vt.finished.finally(() => {
        delete document.documentElement.dataset.transition;
      });
    });
  });
</script>

<svelte:head>
  <link rel="icon" href={page.data.favicon ?? favicon} />
  <link
    rel="preload"
    href={monaSans}
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />
  <link
    rel="preload"
    href={monaSansMono}
    as="font"
    type="font/woff2"
    crossorigin="anonymous"
  />
  <meta name="theme-mode" content={theme.colors.mode} />
  {#if oobColor}
    {@html `<style>html { --oob-color: ${oobColor}; }</style>`}
  {/if}
</svelte:head>

<div class="contents" style={[
    `--user-primary: ${theme.colors.primary}`,
    `--user-secondary: ${secondary}`,
    `--user-background: ${background}`,
    `--user-foreground: ${foreground}`,
    `--user-accent: ${accent}`,
    `--user-font-heading: var(--${theme.fonts.headings.font ?? "font-sans"})`,
    `--user-font-body: var(--${theme.fonts.body.font ?? "font-sans"})`,
    `--user-font-label: var(--${theme.fonts.labels.font ?? "font-mono"})`,
    `--user-case-heading: ${theme.fonts.headings.case ?? "none"}`,
    `--user-case-body: ${theme.fonts.body.case ?? "none"}`,
    `--user-case-label: ${theme.fonts.labels.case ?? "uppercase"}`,
  ].join(";")}>
  {@render children()}
  <Modal bind:show={authModal}>
  <Auth
    bind:modalType={authModalType}
    signUpEnabled={isSignUpEnabled}
    close={() => {
      authModal = false;
    }}
  />
</Modal>
{#if userIsPageOwner}
  <Modal bind:show={userSettingsModal} fullscreen>
    <ProfileSettings
      close={() => {
        userSettingsModal = false;
      }}
    />
  </Modal>
{/if}
</div>
