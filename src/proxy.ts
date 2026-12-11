import { NextResponse, type NextRequest } from "next/server";
import wpIdMap from "../data/wp-id-map.json";

const idMap = wpIdMap as Record<string, string>;

const WP_CAT_ID_MAP: Record<string, string> = {
  "1": "/",
  "3": "/category/resenas/",
  "4": "/category/curiosidades/",
  "5": "/category/viajar/",
  "6": "/category/gemelos/",
  "7": "/category/recien-nacido/",
};

export function proxy(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const wpId =
    searchParams.get("p") ||
    searchParams.get("page_id") ||
    searchParams.get("attachment_id");

  if (wpId !== null) {
    const target = idMap[wpId] || "/";
    return NextResponse.redirect(new URL(target, request.url), 301);
  }

  const catId = searchParams.get("cat");
  if (catId !== null) {
    const target = WP_CAT_ID_MAP[catId] || "/";
    return NextResponse.redirect(new URL(target, request.url), 301);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};
