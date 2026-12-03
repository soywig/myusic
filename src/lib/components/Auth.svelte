<script lang="ts">
  import { authClient } from "#lib/auth.ts";
  import { goto, refreshAll } from "$app/navigation";

  type modalType = "signIn" | "signUp";

  let {
    modalType = $bindable("signIn"),
    signUpEnabled = true,
    close,
  }: {
    modalType: modalType;
    signUpEnabled?: boolean;
    close: () => void;
  } = $props();

  let username = $state("");
  let email = $state("");
  let password = $state("");
  let confirmPassword = $state("");

  let pending = $state(false);

  let displayedErrors = $state<{
    username?: string | undefined;
    email?: string | undefined;
    password?: string | undefined;
    confirmPassword?: string | undefined;
  }>();

  async function signIn() {
    const { data, error } = await authClient.signIn.username({
      username: username,
      password: password,
    });
    if (error) {
      displayError(error);
      return;
    }
    close();
    refreshAll();
  }

  async function signUp() {
    console.log("signing up with", username, email, password, confirmPassword);
    if (password !== confirmPassword) {
      displayedErrors = { confirmPassword: "Passwords don't match." };
      return;
    }
    const { data, error } = await authClient.signUp.email({
      username: username,
      email: email,
      password: password,
      name: username.toLowerCase(),
    });
    if (error) {
      displayError(error);
      return;
    }
    close();
    goto(`/${data.user.username}`, { reset: true });
  }

  function submit() {
    pending = true;
    if (modalType === "signIn") {
      signIn();
    } else {
      signUp();
    }
    pending = false;
  }

  function displayError(error: {
    code?: string | undefined | undefined;
    message?: string | undefined | undefined;
    status: number;
    statusText: string;
  }) {
    console.error("Error:", error);
    displayedErrors = {}; // reset errors
    const errorMap: Record<
      string,
      [field: keyof typeof displayedErrors, msg: string]
    > = {
      INVALID_USERNAME: ["username", "Invalid username."],
      INVALID_PASSWORD: ["password", "Invalid password."],
      INVALID_EMAIL: ["email", "Invalid email."],
      USERNAME_IS_ALREADY_TAKEN: ["username", "Username is already taken."],
      USERNAME_TOO_SHORT: ["username", "Username is too short."],
      PASSWORD_TOO_SHORT: ["password", "Password is too short."],
      VALIDATION_ERROR: ["username", "Validation error."],
      INVALID_USERNAME_OR_PASSWORD: [
        "username",
        "Invalid username or password.",
      ],
    };
    const hit = errorMap[error.code ?? ""];
    displayedErrors = hit ? { [hit[0]]: hit[1] } : {};
    if (!hit)
      alert(error.message ?? error.statusText ?? "An unknown error occurred.");
  }

  let usernameError = $derived(
    username && !/^[a-zA-Z0-9_]+$/.test(username)
      ? "Invalid username."
      : undefined,
  );
</script>

<div class="bg-white text-black p-4 rounded shadow-lg w-full max-w-sm relative">
  <button class="absolute top-2 right-2 p-2 cursor-pointer" onclick={close}>
    <span class="material-symbols-outlined">close</span>
  </button>
  <h1 class="text-3xl font-medium mb-2 font-stretch-expanded">
    {modalType === "signIn" ? "Sign In" : "Sign Up"}
  </h1>

  {#if signUpEnabled}
    <p class="text-sm text-gray-600">
      {modalType === "signIn"
        ? "Don't have an account?"
        : "Already have an account?"}
      <button
        class="hover:underline cursor-pointer text-indigo-500"
        onclick={() => {
          modalType = modalType === "signIn" ? "signUp" : "signIn";
        }}
      >
        {modalType === "signIn" ? " Sign Up" : " Sign In"}
      </button>
    </p>
  {/if}

  <form
    onsubmit={(e) => {
      e.preventDefault();
      submit();
    }}
  >
    <!-- svelte-ignore a11y_autofocus -->
    <input
      type="text"
      placeholder="username"
      autocomplete="username"
      autofocus
      bind:value={username}
      required
      class="font-mono text-sm w-full border border-gray-300 rounded px-3 py-2 mt-3 outline-none focus:ring lowercase placeholder:uppercase"
    />
    {#if usernameError || displayedErrors?.username}
      <p class="text-red-500 text-xs mt-2">
        {usernameError ?? displayedErrors?.username}
      </p>
    {/if}
    {#if modalType === "signUp"}
      <input
        type="email"
        placeholder="email"
        autocomplete="email"
        bind:value={email}
        required
        class="font-mono text-sm w-full border border-gray-300 rounded px-3 py-2 mt-3 outline-none focus:ring lowercase placeholder:uppercase"
      />
      {#if displayedErrors?.email}
        <p class="text-red-500 text-xs mt-2">{displayedErrors.email}</p>
      {/if}
    {/if}
    <input
      type="password"
      placeholder="password"
      autocomplete={modalType === "signIn"
        ? "current-password"
        : "new-password"}
      bind:value={password}
      required
      class="font-mono text-sm w-full border border-gray-300 rounded px-3 py-2 mt-3 outline-none focus:ring placeholder:uppercase"
    />
    {#if displayedErrors?.password}
      <p class="text-red-500 text-xs mt-2">{displayedErrors.password}</p>
    {/if}
    {#if modalType === "signUp"}
      <input
        type="password"
        autocomplete="new-password"
        placeholder="confirm password"
        bind:value={confirmPassword}
        required
        class="font-mono text-sm w-full border border-gray-300 rounded px-3 py-2 mt-3 outline-none focus:ring placeholder:uppercase"
      />
      {#if displayedErrors?.confirmPassword}
        <p class="text-red-500 text-xs mt-2">
          {displayedErrors.confirmPassword}
        </p>
      {/if}
    {/if}
    <input
      type="submit"
      value={modalType === "signIn" ? "Sign In" : "Sign Up"}
      disabled={pending}
      class="text-sm w-full bg-indigo-500 text-white rounded px-3 py-2 mt-4 hover:bg-indigo-600 disabled:bg-gray-300 focus:outline-none cursor-pointer"
    />
  </form>
</div>
