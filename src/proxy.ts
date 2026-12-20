import { NextResponse, type NextRequest } from "next/server";

/** Names of the httpOnly session cookies set by the GreenBasket API. */
const SESSION_COOKIES = ["gb_access", "gb_refresh"];

/**
 * Optimistic route protection: visitors with no session cookie at all are sent to the
 * login page (with a return path) before any dashboard HTML is rendered.
 *
 * This only checks that a cookie exists. The real checks (signature, expiry, revocation,
 * account status, role) happen in the API on every request, and the dashboard shell
 * confirms the session with the API before showing any data.
 */
export function proxy(request: NextRequest) {
  const hasSession = SESSION_COOKIES.some((name) => Boolean(request.cookies.get(name)?.value));
  if (hasSession) {
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;
  const loginUrl = new URL("/login", request.url);
  loginUrl.searchParams.set("redirect", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Product details are for signed-in shoppers (assignment requirement).
  matcher: [
    "/dashboard/:path*",
    "/products/:path*",
    "/cart/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/payment/:path*",
  ],
};
