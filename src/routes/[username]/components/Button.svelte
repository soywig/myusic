<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  let {
    variant = "secondary",
    icon,
    children,
    link = false,
    class: className,
    ...rest
  }: {
    variant?: "primary" | "secondary" | "danger" | "borderless";
    icon?: string;
    link?: boolean;
    children?: Snippet;
  } & HTMLButtonAttributes = $props();

  const styles = {
    primary: "bg-accent hover:bg-accent/90 text-white",
    secondary: "border border-current/30 hover:bg-current/5",
    danger: "bg-red-600 hover:bg-red-700 text-red-50",
    borderless: "hover:bg-current/5",
  };
</script>

<button
  {...rest}
  class={[
    "cursor-pointer text-sm rounded flex items-center justify-center text-center transition-colors",
    styles[variant],
    icon ? children ? "px-3 py-0.75" : "p-0.75" : "px-3 py-1.5",
    link && "hover:underline hover:bg-transparent decoration-current/50 underline-offset-2",
    className,
  ]}
>
  {#if icon}
    <span class={["material-symbols-outlined", children && "mr-2"]}>{icon}</span>
  {/if}
  {#if children}
    {@render children()}
  {/if}
</button>
