import { NextResponse, type NextRequest } from "next/server";

const publicOrigin = "https://greatcomfortservices.com";
const publicRoutePrefixes = ["/book", "/booking", "/policies"];

export function middleware(request: NextRequest) {
  const host = request.headers.get("host")?.split(":")[0] ?? "";
  const { pathname } = request.nextUrl;
  const isAdminHost = host.startsWith("admin.");
  const isLocalHost = host === "localhost" || host === "127.0.0.1";
  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");
  const isPublicRoute = publicRoutePrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  if (!isAdminHost && !isLocalHost && isAdminPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/__not-found";
    return NextResponse.rewrite(url, { status: 404 });
  }

  if (isAdminHost && isAdminPath) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/admin" ? "/" : pathname.replace(/^\/admin/, "");
    return NextResponse.redirect(url);
  }

  if (isAdminHost && isPublicRoute) {
    const url = new URL(`${request.nextUrl.pathname}${request.nextUrl.search}`, publicOrigin);
    return NextResponse.redirect(url);
  }

  if (isAdminHost && !isAdminPath && !pathname.startsWith("/api")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/admin" : `/admin${pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
