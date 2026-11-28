import { forwardApiRequest } from "@/lib/server-api";

export async function GET(request: Request) {
  return forwardApiRequest(request, "/categories");
}
