"use server";

import { revalidatePath, updateTag } from "next/cache";

/**
 * A server action is a public endpoint, so the button can't be the only thing
 * limiting how often the Vercel API gets hit. Anything inside the window is a
 * no-op and reports back honestly.
 */
const WINDOW_MS = 20_000;
let lastResync = 0;

export async function resync(locale: string): Promise<{ ok: boolean; waited: boolean }> {
  const now = Date.now();

  if (now - lastResync < WINDOW_MS) {
    return { ok: true, waited: true };
  }

  lastResync = now;

  // updateTag drops the cached Vercel/hub.json responses and, being inside an
  // action, lets this same request read the fresh ones. revalidatePath is what
  // re-renders the ISR page around them.
  updateTag("projects");
  revalidatePath(`/${locale}`);

  return { ok: true, waited: false };
}
