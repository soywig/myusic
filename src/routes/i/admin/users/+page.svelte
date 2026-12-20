<script lang="ts">
  import { enhance } from "$app/forms";
  import Button from "../../../[username]/components/Button.svelte";

  const { data, form } = $props();

  const users = $derived(data.users);
</script>

<div class="h-full flex-1 flex flex-col p-2 sm:pl-0">
  <div
    class="w-full flex-1 rounded-lg border border-neutral-200 dark:border-neutral-800 overflow-scroll"
  >
    <div
      class="grid grid-cols-[repeat(7,fit-content(20rem))] w-max font-mono text-sm"
    >
      <header
        class="contents uppercase *:px-3 *:py-2 *:bg-neutral-100 *:dark:bg-neutral-900 *:border-b *:not-last:border-e *:border-neutral-200 *:dark:border-neutral-800"
      >
        <div>User ID</div>
        <div>Username</div>
        <div>Display Name</div>
        <div>Email</div>
        <div>Role</div>
        <div>Created At</div>
        <div>Actions</div>
      </header>
      {#each users as user}
        <form
          method="POST"
          action="?/updateUser"
          class="contents *:px-3 *:py-2 *:border-b *:not-last:border-e *:border-neutral-200 *:dark:border-neutral-800 *:overflow-scroll"
          use:enhance={() =>
            ({ update }) =>
              update({ reset: false })}
        >
          <input type="hidden" name="id" value={user.id} />
          <div>{user.id}</div>
          <input type="text" name="username" value={user.username} />
          <input type="text" name="name" value={user.name} />
          <input type="email" name="email" value={user.email} />
          <select name="role" bind:value={user.role}>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
          <div>{user.createdAt.toISOString()}</div>
          <div class="flex gap-2">
            <Button type="submit" variant="borderless" link class="-m-1.5">
              Apply Changes
            </Button>
            <span> · </span>
            <Button
              formaction={user.banned ? "?/unbanUser" : "?/banUser"}
              variant="borderless"
              link
              class="-m-1.5"
            >
              {user.banned ? "Unban" : "Ban"}
            </Button>
            <span> · </span>
            <Button
              formaction="?/removeUser"
              variant="borderless"
              link
              class="-m-1.5"
              onclick={(e) => {
                if (!confirm("remove this user?")) e.preventDefault();
              }}
            >
              Remove
            </Button>
          </div>
        </form>
      {/each}
    </div>
  </div>
</div>
