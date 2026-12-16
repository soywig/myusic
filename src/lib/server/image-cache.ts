// src/lib/server/image-cache.ts
import {
  mkdir,
  readFile,
  rename,
  rm,
  unlink,
  writeFile,
} from "node:fs/promises";
import { dirname, join } from "node:path";

const DIR = process.env.IMAGE_CACHE_DIR ?? ".cache/images";
const HOSTS = [
  "coverartarchive.org",
  "archive.org",
  "dzcdn.net",
  "api.deezer.com",
];
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const MAX_REDIRECTS = 5;

export const imageType = (image: Buffer) =>
  image.subarray(0, 3).toString("hex") === "ffd8ff"
    ? "image/jpeg"
    : image.subarray(0, 8).toString("hex") === "89504e470d0a1a0a"
      ? "image/png"
      : image.subarray(0, 4).toString("ascii") === "RIFF" &&
          image.toString("ascii", 8, 12) === "WEBP"
        ? "image/webp"
        : null;

function isAllowedUrl(value: string) {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }

  return (
    url.protocol === "https:" &&
    !url.username &&
    !url.password &&
    (!url.port || url.port === "443") &&
    HOSTS.some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
    )
  );
}

function isMissingFile(error: unknown) {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
}

function isDirectory(error: unknown) {
  return error instanceof Error && "code" in error && error.code === "EISDIR";
}

async function cancelBody(body: ReadableStream<Uint8Array> | null) {
  try {
    await body?.cancel();
  } catch (error) {
    console.warn("[image cache]", error);
  }
}

async function fetchImage(url: string) {
  let currentUrl = url;

  for (let redirects = 0; redirects <= MAX_REDIRECTS; redirects++) {
    if (!isAllowedUrl(currentUrl)) return null;

    let response: Response;
    try {
      response = await fetch(currentUrl, {
        redirect: "manual",
        signal: AbortSignal.timeout(15_000),
      });
    } catch (error) {
      console.warn("[image cache]", error);
      return null;
    }

    if (![301, 302, 303, 307, 308].includes(response.status)) return response;

    const location = response.headers.get("location");
    await cancelBody(response.body);
    if (!location || redirects === MAX_REDIRECTS) return null;

    try {
      currentUrl = new URL(location, currentUrl).toString();
    } catch {
      return null;
    }
  }

  return null;
}

export async function cachedImage(
  key: string,
  getUrl: () => Promise<string | null | undefined>,
) {
  const path = join(DIR, key);
  try {
    const cached = await readFile(path);
    if (imageType(cached)) return cached;
    await unlink(path);
  } catch (error) {
    if (isDirectory(error) && /^album\/\d+$/.test(key)) {
      await rm(path, { recursive: true, force: true });
    } else if (!isMissingFile(error)) {
      throw error;
    }
  }

  const url = await getUrl();
  if (!url || !isAllowedUrl(url)) return null;
  const res = await fetchImage(url);
  if (!res) return null;
  if (!res.ok) return null;

  const contentLength = Number(res.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_IMAGE_SIZE) {
    await cancelBody(res.body);
    return null;
  }

  if (!res.body) return null;
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    let result: ReadableStreamReadResult<Uint8Array>;
    try {
      result = await reader.read();
    } catch (error) {
      console.warn("[image cache]", error);
      return null;
    }

    const { done, value } = result;
    if (done) break;
    size += value.byteLength;
    if (size > MAX_IMAGE_SIZE) {
      try {
        await reader.cancel();
      } catch (error) {
        console.warn("[image cache]", error);
      }
      return null;
    }
    chunks.push(value);
  }

  const data = Buffer.concat(chunks.map((chunk) => Buffer.from(chunk)));
  if (!imageType(data)) return null;

  await mkdir(dirname(path), { recursive: true });

  const tmp = `${path}.${crypto.randomUUID()}.tmp`;
  await writeFile(tmp, data);
  await rename(tmp, path);
  return data;
}

export function imageResponse(image: Buffer | null, maxAge: number) {
  const type = image && imageType(image);
  if (!image || !type) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": type,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": `public, max-age=${maxAge}`,
    },
  });
}
