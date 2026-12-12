import { apiKeyClient } from "@better-auth/api-key/client";
import {
  inferAdditionalFields,
  usernameClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/svelte";
import type { auth } from "./server/auth";

export const authClient = createAuthClient({
  plugins: [
    usernameClient(),
    apiKeyClient(),
    inferAdditionalFields<typeof auth>(),
  ],
});
