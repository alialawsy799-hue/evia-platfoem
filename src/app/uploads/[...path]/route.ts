import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await context.params;
  const relative = segments.join("/");
  if (!relative || relative.includes("..") || path.isAbsolute(relative)) {
    return new NextResponse(null, { status: 400 });
  }

  const ext = relative.split(".").pop()?.toLowerCase() ?? "";
  const contentType = TYPES[ext];
  if (!contentType) return new NextResponse(null, { status: 404 });

  const candidates = [
    path.join(process.cwd(), "public", "uploads", relative),
    path.join("/tmp", "uploads", relative),
  ];

  for (const filePath of candidates) {
    try {
      const data = await readFile(filePath);
      return new NextResponse(data, {
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch {
      /* try next */
    }
  }

  return new NextResponse(null, { status: 404 });
}
