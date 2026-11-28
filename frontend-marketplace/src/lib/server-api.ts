import { cookies } from "next/headers";

export const SESSION_COOKIE = "marketplace_session";
export const BACKEND_API_URL = (
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001/api"
).replace(/\/$/, "");

export async function forwardApiRequest(
  request: Request,
  backendPath: string,
): Promise<Response> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  if (token) headers.set("authorization", `Bearer ${token}`);

  const method = request.method.toUpperCase();
  const body = method === "GET" || method === "HEAD" ? undefined : await request.text();

  try {
    const backendResponse = await fetch(`${BACKEND_API_URL}${backendPath}`, {
      method,
      headers,
      body,
      cache: "no-store",
    });
    const responseHeaders = new Headers();
    const responseType = backendResponse.headers.get("content-type");
    if (responseType) responseHeaders.set("content-type", responseType);
    return new Response(await backendResponse.arrayBuffer(), {
      status: backendResponse.status,
      headers: responseHeaders,
    });
  } catch {
    return Response.json(
      { success: false, message: "No se pudo conectar con el backend", data: null },
      { status: 502 },
    );
  }
}
