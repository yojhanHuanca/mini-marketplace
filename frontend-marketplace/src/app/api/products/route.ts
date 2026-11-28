import { forwardApiRequest } from "@/lib/server-api";

export async function GET(request: Request) {
  const query = new URL(request.url).search;
  return forwardApiRequest(request, `/products${query}`);
}

export async function POST(request: Request) {
  return forwardApiRequest(request, "/products");
}
