<script lang="ts">
  import { authClient } from "#lib/auth.ts";
  import Button from "#lib/components/Button.svelte";
  import TextField from "#lib/components/TextField.svelte";
  import { goto } from "$app/navigation";
  import Section from "../Section.svelte";

  let password = $state("");
  let confirmation = $state("");
  let pending = $state(false);
  let errorMessage = $state("");

  async function deleteAccount(event: SubmitEvent) {
    event.preventDefault();
    errorMessage = "";
    if (confirmation !== "DELETE") {
      errorMessage = 'Type "DELETE" to confirm account deletion.';
      return;
    }

    pending = true;
    try {
      const { data, error } = await authClient.deleteUser({ password });
      if (error) {
        errorMessage = error.message ?? "Unable to delete your account.";
        return;
      }
      if (!data?.success) {
        errorMessage = data?.message ?? "Unable to delete your account.";
        return;
      }
      await goto("/", { invalidateAll: true });
    } catch (error) {
      console.error("Failed to delete account", error);
      errorMessage =
        error instanceof Error
          ? error.message
          : "Unable to delete your account.";
    } finally {
      pending = false;
    }
  }
</script>

<Section title="Danger Zone" titleClass="text-red-700 dark:text-red-400">
  <div
    class="my-4 rounded-md border border-red-300 p-4 pt-3.5 dark:border-red-900"
  >
    <h3 class="font-medium text-red-700 dark:text-red-400">Delete account</h3>
    <p class="mt-1 mb-3 text-sm text-current/75">
      This permanently deletes your account, listens, and API keys. This cannot
      be undone.
    </p>
    <form onsubmit={deleteAccount} class="flex max-w-sm flex-col gap-3">
      <TextField
        label="Confirm with your password"
        name="password"
        type="password"
        autocomplete="current-password"
        bind:value={password}
        required
      />
      <TextField
        label="Type DELETE to continue"
        name="confirmation"
        autocomplete="off"
        bind:value={confirmation}
        required
      />
      {#if errorMessage}
        <p class="text-sm text-red-600" role="alert">{errorMessage}</p>
      {/if}
      <Button
        type="submit"
        disabled={pending}
        variant="danger"
        class="self-start font-bold"
      >
        {pending ? "Deleting..." : "PERMANENTLY delete account"}
      </Button>
    </form>
  </div>
</Section>
