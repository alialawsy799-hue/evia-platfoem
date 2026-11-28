import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { get } from "@vercel/blob";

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

  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) {
    try {
      const result = await get(`uploads/${relative}`, { access: "private", useCache: false });
      if (result?.statusCode === 200 && result.stream) {
        return new NextResponse(result.stream, {
          headers: {
            "Content-Type": result.blob.contentType || contentType,
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    } catch {
      /* not in blob */
    }
  }

  return new NextResponse(null, { status: 404 });
}
