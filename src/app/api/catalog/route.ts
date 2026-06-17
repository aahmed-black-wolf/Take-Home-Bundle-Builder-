import { NextResponse } from "next/server";
import { getCatalogFromSource } from "@/lib/catalog";

// Small backend route (bonus): serves the bundle catalog JSON.
export async function GET() {
  const catalog = await getCatalogFromSource();
  return NextResponse.json(catalog, {
    headers: { "Cache-Control": "public, max-age=60" },
  });
}
