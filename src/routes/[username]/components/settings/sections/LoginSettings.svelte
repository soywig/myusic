<script lang="ts">
  import { authClient } from "#lib/auth.ts";
  import Button from "../../Button.svelte";
  import Section from "../Section.svelte";
  import TextField from "../TextField.svelte";

  const session = authClient.useSession();

  // fields
  let newEmail = $state("");
  let currentPassword = $state("");
  let newPassword = $state("");
  let confirmPassword = $state("");
  let emailPending = $state(false);
  let passwordPending = $state(false);
  let emailError = $state("");
  let passwordError = $state("");
  let emailSuccess = $state("");
  let passwordSuccess = $state("");

  async function changeEmail(event: SubmitEvent) {
    event.preventDefault();
    emailPending = true;
    emailError = "";
    emailSuccess = "";

    try {
      const { data, error } = await authClient.changeEmail({ newEmail });
      if (error) {
        emailError = error.message ?? "Unable to update your email address.";
        return;
      }
      if (!data?.status) {
        emailError = "Unable to update your email address.";
        return;
      }
      emailSuccess = "Email address updated.";
    } catch (error) {
      console.error("Failed to change email address", error);
      emailError =
        error instanceof Error
          ? error.message
          : "Unable to update your email address.";
    } finally {
      emailPending = false;
    }
  }

  async function changePassword(event: SubmitEvent) {
    event.preventDefault();
    passwordError = "";
    passwordSuccess = "";

    if (newPassword !== confirmPassword) {
      passwordError = "New passwords don't match.";
      return;
    }

    passwordPending = true;
    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (error) {
        passwordError = error.message ?? "Unable to update your password.";
        return;
      }
      currentPassword = "";
      newPassword = "";
      confirmPassword = "";
      passwordSuccess = "Password updated.";
    } catch (error) {
      console.error("Failed to change password", error);
      passwordError =
        error instanceof Error
          ? error.message
          : "Unable to update your password.";
    } finally {
      passwordPending = false;
    }
  }
</script>

<Section title="Email & Password">
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 my-4">
    <form
      onsubmit={changeEmail}
      class="flex w-full flex-col p-4 rounded border border-gray-300 dark:border-gray-700"
    >
      <h4 class="text-sm font-medium">Current email</h4>
      <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">
        {$session.data?.user.email ?? ""}
      </p>
      <TextField
        label="New email"
        name="new-email"
        type="email"
        autocomplete="email"
        bind:value={newEmail}
        required
      />

      <p class="text-xs text-gray-600 dark:text-gray-400 mt-2">
        Email changes take effect immediately and are not verified.
      </p>
      {#if emailError}
        <p class="text-sm text-red-600" role="alert">{emailError}</p>
      {/if}
      {#if emailSuccess}
        <p class="text-sm text-green-700" role="status">{emailSuccess}</p>
      {/if}
      <div class="flex-1" aria-hidden="true"></div>
      <Button
        type="submit"
        disabled={emailPending}
        variant="primary"
        class="self-end mt-4"
      >
        {emailPending ? "Updating..." : "Update email"}
      </Button>
    </form>

    <form
      onsubmit={changePassword}
      class="flex w-full flex-col gap-3 p-4 rounded border border-gray-300 dark:border-gray-700"
    >
      <TextField
        label="Current password"
        name="current-password"
        type="password"
        autocomplete="current-password"
        bind:value={currentPassword}
        required
      />
      <TextField
        label="New password"
        name="new-password"
        type="password"
        autocomplete="new-password"
        bind:value={newPassword}
        minlength="8"
        required
      />
      <TextField
        label="Confirm new password"
        name="confirm-password"
        type="password"
        autocomplete="new-password"
        bind:value={confirmPassword}
        minlength="8"
        required
      />
      {#if passwordError}
        <p class="text-sm text-red-600" role="alert">{passwordError}</p>
      {/if}
      {#if passwordSuccess}
        <p class="text-sm text-green-700" role="status">{passwordSuccess}</p>
      {/if}
      <Button
        type="submit"
        disabled={passwordPending}
        variant="primary"
        class="self-end mt-1"
      >
        {passwordPending ? "Updating..." : "Update password"}
      </Button>
    </form>
  </div>
</Section>
