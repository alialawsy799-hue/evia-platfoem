import { get, put } from "@vercel/blob";
import type { CatalogState } from "@/lib/types";

const CATALOG_BLOB = "evia-catalog-store.json";

export function isCatalogBlobConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

export async function readCatalogBlob(): Promise<CatalogState | null> {
  if (!isCatalogBlobConfigured()) return null;
  const result = await get(CATALOG_BLOB, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  const text = await new Response(result.stream).text();
  if (!text.trim()) return null;
  return JSON.parse(text) as CatalogState;
}

export async function writeCatalogBlob(state: CatalogState) {
  if (!isCatalogBlobConfigured()) return;
  await put(CATALOG_BLOB, JSON.stringify(state), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
    cacheControlMaxAge: 60,
  });
}
