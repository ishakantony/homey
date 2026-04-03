import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export async function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  const { pathname } = request.nextUrl;

  const authPages = ["/login", "/signup"];
  const preAppPages = ["/create-home", "/select-home"];
  const appPages = ["/dashboard", "/tasks", "/contractors", "/records", "/settings"];

  const isAuthPage = authPages.some((p) => pathname === p);
  const isPreAppPage = preAppPages.some((p) => pathname === p);
  const isAppPage = appPages.some((p) => pathname.startsWith(p));

  // Authenticated user on auth pages → go to select-home (per D-05)
  if (sessionCookie && isAuthPage) {
    return NextResponse.redirect(new URL("/select-home", request.url));
  }

  // Unauthenticated user on protected routes → login
  if (!sessionCookie && (isAppPage || isPreAppPage)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/tasks/:path*",
    "/contractors/:path*",
    "/records/:path*",
    "/settings/:path*",
    "/create-home",
    "/select-home",
    "/login",
    "/signup",
  ],
};
