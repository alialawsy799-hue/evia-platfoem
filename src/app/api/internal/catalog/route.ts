import { NextResponse } from "next/server";
import { catalogKeyMatches } from "@/lib/data/catalog-secret";
import { readStore, writeStore } from "@/lib/data/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function unauthorized() {
  return NextResponse.json({ error: "unauthorized" }, { status: 401 });
}

function keyFrom(request: Request) {
  return request.headers.get("x-evia-store-key");
}

export async function GET(request: Request) {
  if (!catalogKeyMatches(keyFrom(request))) return unauthorized();
  const store = await readStore({ localOnly: true });
  return NextResponse.json(store);
}

export async function PUT(request: Request) {
  if (!catalogKeyMatches(keyFrom(request))) return unauthorized();
  const payload = (await request.json()) as unknown;
  if (!payload || typeof payload !== "object") {
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  }
  await writeStore(payload as Parameters<typeof writeStore>[0], { localOnly: true });
  return NextResponse.json({ ok: true });
}
