import z from "zod";
import { db } from "./db";
import { globalSettings } from "./db/schema";

const checkbox = z.preprocess((v) => v === "on", z.boolean());

export const globalSettingsSchema = z.object({
  defaultPage: z.enum(["user", "about"]),
  defaultUserPage: z.string().trim().optional(),
  signUpsEnabled: checkbox,
  byokSpotifyEnabled: checkbox,
  imageCacheEnabled: checkbox,
  userPfpsEnabled: checkbox,
});

const defaults: GlobalSettings = {
  defaultPage: "user",
  defaultUserPage: "",
  signUpsEnabled: true,
  byokSpotifyEnabled: false,
  imageCacheEnabled: true,
  userPfpsEnabled: true,
};

export type GlobalSettings = z.infer<typeof globalSettingsSchema>;

export function getGlobals(): GlobalSettings {
  const row = db.select().from(globalSettings).get();
  if (!row) return defaults;

  return { ...row, defaultUserPage: row.defaultUserPage ?? "" };
}

export function setGlobals(newGlobals: GlobalSettings) {
  db.insert(globalSettings)
    .values({
      id: 1,
      ...newGlobals,
    })
    .onConflictDoUpdate({
      target: globalSettings.id,
      set: newGlobals,
    })
    .run();
}
