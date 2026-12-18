import { user } from "#lib/server/db/auth.schema.ts";
import { db } from "#lib/server/db/index.ts";
import { randomInt } from "node:crypto";

let currentCode: number | null = null;
let currentExpiration: number | null = null;
let currentAttempts: number = 0;

export function shouldOnboardingRun(): boolean {
  const users = db.select().from(user).limit(1).all();
  return users.length < 1;
}

export function getNewOnboardingCode(): { code: number; expiresAt: number } {
  currentCode = randomInt(1_000_000);
  currentExpiration = Date.now() + 10 * 60 * 1000; // 10 minutes from now

  return {
    code: currentCode,
    expiresAt: currentExpiration,
  };
}

export function verifyOnboardingCode(code: number): boolean {
  if (currentCode === null || !currentExpiration) return false;
  if (Date.now() > currentExpiration) return false;
  const isValid = code === currentCode;
  if (!isValid) {
    currentAttempts++;
    if (currentAttempts >= 3) {
      currentCode = null;
      currentExpiration = null;
    }
    return false;
  }
  currentAttempts = 0;
  return true;
}

export function canRetry(): boolean {
  return currentAttempts < 3;
}
