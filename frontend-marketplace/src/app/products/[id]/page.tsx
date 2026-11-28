import ProductDetailView from "@/components/ProductDetailView";
import { connection } from "next/server";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  return <ProductDetailView id={id} />;
}
