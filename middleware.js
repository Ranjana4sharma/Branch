import { NextResponse } from "next/server";

export function middleware(request) {
  const path = request.nextUrl.pathname;
  if (!path.startsWith("/dashboard")) return NextResponse.next();
  const token = request.cookies.get("lms_token");
  if (!token?.value) {
    const url = new URL("/auth/login", request.url);
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*"],
};
