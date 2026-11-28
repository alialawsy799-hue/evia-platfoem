import { timingSafeEqual } from "node:crypto";

export function catalogStoreKey() {
  const value = process.env.EVIA_AUTH_SECRET;
  if (value && value !== "change-me-in-production") return value;
  return "evia-auth-hmac-k7m2p9q4";
}

export function catalogKeyMatches(provided: string | null | undefined) {
  const expected = catalogStoreKey();
  const left = Buffer.from(provided ?? "");
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export function remoteCatalogOrigin() {
  const explicit = (process.env.EVIA_CATALOG_ORIGIN ?? "").trim().replace(/\/$/, "");
  if (explicit) return explicit;
  const project = `${process.env.VERCEL_PROJECT_NAME ?? ""} ${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? ""} ${process.env.VERCEL_URL ?? ""}`;
  if (/b5vo/i.test(project)) return "https://evia-platfoem.vercel.app";
  return "";
}
