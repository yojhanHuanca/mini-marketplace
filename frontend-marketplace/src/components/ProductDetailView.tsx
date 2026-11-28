"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ApiResponse, Product } from "@/types/product";
import { getProductImage } from "@/lib/catalog-visuals";

function formatPrice(price: number | string) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(Number(price));
}

export default function ProductDetailView({ id }: { id: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadProduct = async () => {
      try {
        const response = await fetch(`/api/products/${encodeURIComponent(id)}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const result: ApiResponse<Product> = await response.json();
        if (!response.ok || !result.success) {
          setError("No encontramos ese producto en la tienda.");
          return;
        }
        setProduct(result.data);
      } catch (loadError) {
        if (loadError instanceof Error && loadError.name === "AbortError") return;
        setError("No se pudo conectar con la tienda. Intenta de nuevo.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void loadProduct();
    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <div className="detail-wrap">
        <div className="detail-skeleton" aria-label="Cargando producto" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="detail-wrap">
        <Link className="back-link" href="/">← Volver al catálogo</Link>
        <div className="catalog-message catalog-error" role="alert">
          <span className="message-symbol">!</span>
          <div>
            <strong>Este producto no está disponible</strong>
            <p>{error || "Vuelve al catálogo para encontrar otros productos."}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="detail-wrap">
      <Link className="back-link" href="/">← Volver al catálogo</Link>
      <article className="detail-card">
        <div className="detail-art">
          <img
            src={product.imageUrl || getProductImage(product.category?.slug, product.id)}
            alt={product.nombre}
            className="detail-image"
          />
          <span className="detail-image-caption">{product.category?.name || "ProductStore"} / {product.id}</span>
        </div>
        <div className="detail-content">
          {product.category && <span className="detail-category">{product.category.name}</span>}
          <h1>{product.nombre}</h1>
          <p className="detail-price">{formatPrice(product.precio)}</p>
          <div className="detail-divider" />
          <h2>Sobre este producto</h2>
          <p className="detail-description">
            {product.descripcion || "Un compañero práctico para tu día a día."}
          </p>
          <div className="detail-id">Código de producto <strong>#{product.id}</strong></div>
          <Link href="/" className="detail-cta">Seguir explorando</Link>
        </div>
      </article>
    </div>
  );
}
