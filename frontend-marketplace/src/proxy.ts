import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "marketplace_session";
const DEVELOPMENT_SECRET = "local-marketplace-only-secret-change-before-deploy";

type SessionPayload = {
  sub: string;
  role: "CUSTOMER" | "ADMIN";
  exp: number;
};

function readSession(token: string): SessionPayload | null {
  try {
    const [headerPart, payloadPart, signaturePart] = token.split(".");
    if (!headerPart || !payloadPart || !signaturePart) return null;

    const header = JSON.parse(Buffer.from(headerPart, "base64url").toString("utf8"));
    if (header.alg !== "HS256") return null;

    const configuredSecret = process.env.JWT_SECRET;
    if (
      process.env.NODE_ENV === "production" &&
      (!configuredSecret || configuredSecret.length < 32 || configuredSecret === DEVELOPMENT_SECRET)
    ) {
      return null;
    }
    const secret = configuredSecret || DEVELOPMENT_SECRET;
    const expected = createHmac("sha256", secret)
      .update(`${headerPart}.${payloadPart}`)
      .digest();
    const provided = Buffer.from(signaturePart, "base64url");
    if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) {
      return null;
    }

    const payload = JSON.parse(
      Buffer.from(payloadPart, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (
      !payload.sub ||
      !payload.exp ||
      payload.exp <= Math.floor(Date.now() / 1000) ||
      !["CUSTOMER", "ADMIN"].includes(payload.role)
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? readSession(token) : null;

  if (!session) {
    if (isAuthPage) return NextResponse.next();

    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    const response = NextResponse.redirect(loginUrl);
    if (token) {
      response.cookies.set(SESSION_COOKIE, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });
    }
    return response;
  }

  if (isAuthPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (pathname.startsWith("/admin") && session.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/products/:path*", "/admin/:path*", "/login", "/register"],
};
