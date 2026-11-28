import { forwardApiRequest } from "@/lib/server-api";

type RouteContext = { params: Promise<{ id: string }> };

async function forwardProductRequest(request: Request, context: RouteContext) {
  const { id } = await context.params;
  return forwardApiRequest(request, `/products/${encodeURIComponent(id)}`);
}

export async function GET(request: Request, context: RouteContext) {
  return forwardProductRequest(request, context);
}

export async function PUT(request: Request, context: RouteContext) {
  return forwardProductRequest(request, context);
}

export async function DELETE(request: Request, context: RouteContext) {
  return forwardProductRequest(request, context);
}
