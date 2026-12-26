import { auth } from "#lib/server/auth.js";
import { user } from "#lib/server/db/auth.schema.ts";
import { db } from "#lib/server/db/index.ts";
import { fail, type RequestEvent } from "@sveltejs/kit";
import { APIError } from "better-auth/api";
import z from "zod";
import { checkPermissionFor } from "../utils";

export const load = async () => ({
  users: await db.select().from(user),
});

const updateSchema = z.object({
  id: z.string().min(1),
  username: z.string().min(1),
  name: z.string().min(1),
  email: z.email(),
  role: z.enum(["user", "admin"]),
});

const toFail = (e: unknown) => {
  if (e instanceof APIError) return fail(e.statusCode, { error: e.message });
  throw e;
};

const idSchema = z.object({ id: z.string().min(1) });

const idAction =
  (fn: (userId: string, headers: Headers) => Promise<unknown>) =>
  async ({ request }: RequestEvent) => {
    await checkPermissionFor(request);
    const parsed = idSchema.safeParse(
      Object.fromEntries(await request.formData()),
    );
    if (!parsed.success) return fail(400, { error: "Missing user ID" });

    try {
      await fn(parsed.data.id, request.headers);
      return { success: true };
    } catch (e) {
      return toFail(e);
    }
  };

export const actions = {
  updateUser: async ({ request }) => {
    await checkPermissionFor(request);
    const parsed = updateSchema.safeParse(
      Object.fromEntries(await request.formData()),
    );
    if (!parsed.success) {
      return fail(400, { error: z.prettifyError(parsed.error) });
    }
    const { id, ...data } = parsed.data;

    try {
      await auth.api.adminUpdateUser({
        body: { userId: id, data },
        headers: request.headers,
      });
      return { success: true };
    } catch (e) {
      return toFail(e);
    }
  },

  banUser: idAction((userId, headers) =>
    auth.api.banUser({ body: { userId }, headers }),
  ),
  unbanUser: idAction((userId, headers) =>
    auth.api.unbanUser({ body: { userId }, headers }),
  ),
  removeUser: idAction((userId, headers) =>
    auth.api.removeUser({ body: { userId }, headers }),
  ),
};
