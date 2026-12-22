import { NextResponse, type NextRequest } from "next/server";
import { withSignedVisitor } from "@/lib/visitorSignature";

/** Names of the httpOnly session cookies set by the GreenBasket API. */
const SESSION_COOKIES = ["gb_access", "gb_refresh"];

/**
 * API requests are forwarded to the Express server by the rewrite in next.config.ts. Here they
 * get the visitor's IP, signed for the API's per-visitor rate limits. Vercel sets the visitor
 * IP headers itself (overwriting what browsers send), so they are trusted only on Vercel.
 */
async function forwardApiRequest(request: NextRequest) {
  const headers = await withSignedVisitor(request.headers, {
    secret: process.env.VISITOR_IP_SECRET,
    trustPlatformIp: process.env.VERCEL === "1",
  });
  return NextResponse.next({ request: { headers } });
}

/**
 * Optimistic route protection: visitors with no session cookie at all are sent to the
 * login page (with a return path) before any dashboard HTML is rendered.
 *
 * This only checks that a cookie exists. The real checks (signature, expiry, revocation,
 * account status, role) happen in the API on every request, and the dashboard shell
 * confirms the session with the API before showing any data.
 */
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/api/v1/")) {
    return forwardApiRequest(request);
  }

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
  matcher: [
    "/api/v1/:path*",
    // Product details are for signed-in shoppers (assignment requirement).
    "/dashboard/:path*",
    "/products/:path*",
    "/cart/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/payment/:path*",
  ],
};
