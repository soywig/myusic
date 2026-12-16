// src/lib/server/image-cache.ts
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

const DIR = process.env.IMAGE_CACHE_DIR ?? ".cache/images";

export async function cachedImage(
  key: string,
  getUrl: () => Promise<string | null | undefined>,
) {
  const path = join(DIR, key);
  try {
    return await readFile(path);
  } catch {}

  const url = await getUrl();
  if (!url) return null;
  const res = await fetch(url);
  if (!res.ok) return null;

  const data = Buffer.from(await res.arrayBuffer());
  await mkdir(dirname(path), { recursive: true });

  const tmp = `${path}.${crypto.randomUUID()}.tmp`;
  await writeFile(tmp, data);
  await rename(tmp, path);
  return data;
}
