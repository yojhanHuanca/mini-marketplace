import { NextResponse } from "next/server";
import { BACKEND_API_URL, SESSION_COOKIE } from "@/lib/server-api";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const backendResponse = await fetch(`${BACKEND_API_URL}/auth/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
    });
    const result = await backendResponse.json();
    if (!backendResponse.ok) {
      return NextResponse.json(result, { status: backendResponse.status });
    }

    const response = NextResponse.json(
      {
        success: true,
        message: result.message,
        data: { user: result.data.user },
      },
      { status: 201 },
    );
    response.cookies.set(SESSION_COOKIE, result.data.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch {
    return NextResponse.json(
      { success: false, message: "No se pudo contactar con el servidor", data: null },
      { status: 502 },
    );
  }
}
