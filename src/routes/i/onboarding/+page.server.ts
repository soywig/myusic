import { auth } from "#lib/server/auth.ts";
import {
  getGlobals,
  setGlobals,
  type GlobalSettings,
} from "#lib/server/global-settings.ts";
import {
  canRetry,
  shouldOnboardingRun,
  verifyOnboardingCode,
} from "#lib/server/onboarding.ts";
import { error, fail, redirect } from "@sveltejs/kit";

export const actions = {
  createAccount: async ({ request }) => {
    const data = Object.fromEntries((await request.formData()).entries());

    // check ownership code
    const isOwner = data.verification
      ? verifyOnboardingCode(Number(data.verification))
      : false;

    if (!isOwner) {
      return fail(400, {
        errors: {
          verification: canRetry()
            ? "Invalid verification code."
            : "Invalid verification code. Too many failed attempts.",
        },
      });
    }

    // check that onboarding can still run
    if (!shouldOnboardingRun()) {
      return fail(400, {
        errors: { general: "Onboarding has already been completed." },
      });
    }

    // sign up
    if (data.password !== data.confirmPassword) {
      return fail(400, {
        errors: { confirmPassword: "Passwords do not match" },
      });
    }
    try {
      const result = await auth.api.createUser({
        body: {
          email: String(data.email),
          password: String(data.password),
          name: String(data.username).toLowerCase(),
          role: "admin",
          data: { username: String(data.username) },
        },
      });
      await auth.api.signInUsername({
        body: {
          username: String(data.username).toLowerCase(),
          password: String(data.password),
        },
        headers: request.headers,
      });
      return { successCreating: true, user: result.user };
    } catch (error) {
      console.error("Error creating account:", error);
      return fail(400, {
        errors: {
          general: "Failed to create account.",
        },
      });
    }
  },
  globals: async ({ request }) => {
    const session = await auth.api.getSession({ headers: request.headers });
    if (session?.user.role !== "admin") {
      error(401, "Unauthorized");
    }

    try {
      const data = Object.fromEntries((await request.formData()).entries());

      const currentGlobals = getGlobals();

      const newGlobals: GlobalSettings = {
        ...currentGlobals,
        defaultPage: "user",
        defaultUserPage: String(data.defaultPage).replace(/^\//, ""),
        signUpsEnabled: data.signUpsEnabled === "on",
      };
      setGlobals(newGlobals);
    } catch (error) {
      console.error("Error updating global settings:", error);
      return fail(400, {
        successCreating: true,
        user: session.user,
        errors: {
          general: "Failed to update global settings.",
        },
      });
    }
    redirect(303, "/i/connect");
  },
};
