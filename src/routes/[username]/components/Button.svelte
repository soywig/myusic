<script lang="ts">
  import type { Component, Snippet } from "svelte";
  import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";

  let {
    variant = "secondary",
    icon: Icon,
    iconSize = 20,
    children,
    link = false,
    class: className,
    disabled = false,
    href,
    ...rest
  }: {
    variant?: "primary" | "secondary" | "danger" | "borderless";
    icon?: Component<any>;
    iconSize?: number;
    link?: boolean;
    children?: Snippet;
    disabled?: boolean;
    href?: string;
  } & HTMLButtonAttributes & HTMLAnchorAttributes = $props();

  const styles = {
    primary: "bg-accent hover:bg-accent/90 text-white",
    secondary: "border border-current/20 hover:bg-current/7.5",
    danger: "bg-red-600 hover:bg-red-700 text-red-50",
    borderless: "hover:bg-current/7.5",
  };
</script>

<svelte:element
  this={href ? "a" : "button"}
  {href}
  {disabled}
  {...rest}
  class={[
    "cursor-pointer text-sm rounded flex items-center justify-center text-center transition-colors disabled:bg-neutral-300 disabled:dark:bg-neutral-700 disabled:text-neutral-500 dark:disabled:text-neutral-400 disabled:cursor-not-allowed disabled:hover:bg-neutral-300 dark:disabled:hover:bg-neutral-700",
    styles[variant],
    Icon ? children ? "px-3 py-1.5" : "p-1.5" : "px-3 py-1.5",
    link && "hover:underline hover:bg-transparent decoration-current/50 underline-offset-2",
    className,
  ]}
>
  {#if Icon}
    <Icon class={[children && "mr-2"]} stroke={1.8} size={iconSize} />
  {/if}
  {#if children}
    {@render children()}
  {/if}
</svelte:element>
