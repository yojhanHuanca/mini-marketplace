import ProductDetailView from "@/components/ProductDetailView";
import { connection } from "next/server";
import { Suspense } from "react";

async function ProductContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  return <ProductDetailView id={id} />;
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-6 py-16">Cargando producto...</div>}>
      <ProductContent params={params} />
    </Suspense>
  );
}
