"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ApiResponse, Category, Product } from "@/types/product";
import ScrollReveal from "@/components/ScrollReveal";
import { getCategoryImage, getProductImage } from "@/lib/catalog-visuals";

type SortMode = "recent" | "price-low" | "price-high" | "name";

function formatPrice(price: number | string) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(Number(price));
}

export default function ProductCatalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const collectionRail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          fetch("/api/products", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);
        const productResult: ApiResponse<Product[]> = await productResponse.json();
        const categoryResult: ApiResponse<Category[]> = await categoryResponse.json();

        if (!productResponse.ok || !productResult.success) {
          throw new Error(productResult.message || "No se pudo cargar el catálogo.");
        }
        setProducts(productResult.data);
        if (categoryResponse.ok && categoryResult.success) {
          setCategories(categoryResult.data);
        }
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "No se pudo conectar con el catálogo.",
        );
      } finally {
        setLoading(false);
      }
    };

    void loadCatalog();
  }, []);

  const visibleProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("es");
    const filtered = products.filter((product) => {
      const matchesCategory =
        activeCategory === null || product.categoryId === activeCategory;
      const searchableText = [
        product.nombre,
        product.descripcion || "",
        product.category?.name || "",
      ]
        .join(" ")
        .toLocaleLowerCase("es");
      return matchesCategory && searchableText.includes(normalizedSearch);
    });

    return [...filtered].sort((a, b) => {
      if (sortMode === "price-low") return Number(a.precio) - Number(b.precio);
      if (sortMode === "price-high") return Number(b.precio) - Number(a.precio);
      if (sortMode === "name") return a.nombre.localeCompare(b.nombre, "es");
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }, [activeCategory, products, search, sortMode]);

  return (
    <div className="storefront">
      <div className="campaign-strip">
        <span className="campaign-strip-index">PS / 01</span>
        <p>TECNOLOGÍA PARA CADA FORMA DE CREAR</p>
        <a href="#colecciones">Descubrir la selección <span aria-hidden="true">↘</span></a>
      </div>

      <section className="store-hero">
        <div className="store-hero-inner">
          <div className="store-hero-copy">
            <p className="hero-kicker">Objetos para tus ideas · Colección 2026</p>
            <h1>
              Todo empieza
              <br />
              con una buena <span>elección.</span>
            </h1>
            <p className="hero-description">
              Encuentra tecnología útil para estudiar, trabajar y hacer espacio
              para lo que viene.
            </p>
            <a className="hero-cta" href="#catalogo">
              Explorar productos <span aria-hidden="true">↗</span>
            </a>
            <span className="hero-footnote">Una selección para todos los días</span>
          </div>

          <div className="hero-image-panel">
            <img
              src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1800&q=90"
              alt="Laptop en un espacio de trabajo contemporáneo"
              fetchPriority="high"
            />
            <div className="hero-image-shade" />
            <span className="hero-image-label">TECNOLOGÍA, SIN COMPLICACIONES</span>
            <span className="hero-image-caption">Un espacio para hacer más.</span>
            <a href="#colecciones" className="hero-scroll" aria-label="Ir a las colecciones">
              <span>Desliza para descubrir</span><i aria-hidden="true">↓</i>
            </a>
          </div>
        </div>
      </section>

      <div className="store-ticker" aria-label="ProductStore: tecnología para tus ideas">
        <div className="store-ticker-track" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <span key={index}>PRODUCTSTORE <i>✳</i> TECNOLOGÍA PARA TUS IDEAS <i>✳</i></span>
          ))}
        </div>
      </div>

      <section className="collections-section" id="colecciones" aria-labelledby="collections-title">
        <div className="editorial-heading">
          <div>
            <p className="section-kicker">Hecho para tu rutina</p>
            <h2 id="collections-title">Explora por categoría<span>.</span></h2>
          </div>
          <div className="rail-controls" aria-label="Controles de colecciones">
            <button
              type="button"
              aria-label="Ver categorías anteriores"
              onClick={() => collectionRail.current?.scrollBy({ left: -360, behavior: "smooth" })}
            >←</button>
            <button
              type="button"
              aria-label="Ver más categorías"
              onClick={() => collectionRail.current?.scrollBy({ left: 360, behavior: "smooth" })}
            >→</button>
          </div>
        </div>
        <div className="collection-rail" ref={collectionRail}>
          {categories.map((category, index) => (
            <button
              type="button"
              className="collection-card"
              key={category.id}
              onClick={() => {
                setActiveCategory(category.id);
                document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" });
              }}
              aria-label={`Ver productos de ${category.name}`}
            >
              <img src={getCategoryImage(category.slug)} alt="" loading="lazy" />
              <span className="collection-shade" />
              <span className="collection-index">0{index + 1}</span>
              <span className="collection-name">{category.name}</span>
              <span className="collection-arrow" aria-hidden="true">↗</span>
            </button>
          ))}
          {!categories.length && !loading && !error && (
            <p className="collection-empty">Las colecciones aparecerán aquí cuando estén disponibles.</p>
          )}
        </div>
        <div className="collections-footline">
          <span>01 — {String(categories.length).padStart(2, "0")} colecciones</span>
          <span>Desliza para explorar <i aria-hidden="true">→</i></span>
        </div>
      </section>

      <section className="catalog-section" id="catalogo" aria-labelledby="catalog-title">
        <div className="catalog-heading-row">
          <div>
            <p className="section-kicker">La selección ProductStore</p>
            <h2 id="catalog-title">Encuentra tu próximo favorito<span>.</span></h2>
          </div>
          <p className="catalog-intro">Piezas elegidas para acompañar tus ideas, día tras día.</p>
        </div>

        <div className="catalog-toolbar">
          <label className="catalog-search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" /></svg>
            <input
              type="search"
              placeholder="Buscar en la tienda"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Buscar productos"
            />
          </label>
          <div className="category-filters" aria-label="Filtrar por categoría">
            <button
              type="button"
              className={`category-filter ${activeCategory === null ? "active" : ""}`}
              onClick={() => setActiveCategory(null)}
            >
              Todo <span>{products.length}</span>
            </button>
            {categories.map((category) => (
              <button
                type="button"
                key={category.id}
                className={`category-filter ${activeCategory === category.id ? "active" : ""}`}
                onClick={() => setActiveCategory(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>
          <p className="result-count">
            {loading ? "Buscando productos…" : `${visibleProducts.length} resultados`}
          </p>
          <label className="sort-control">
            <span>Ordenar por</span>
            <select
              value={sortMode}
              onChange={(event) => setSortMode(event.target.value as SortMode)}
              aria-label="Ordenar productos"
            >
              <option value="recent">Más recientes</option>
              <option value="price-low">Precio: menor a mayor</option>
              <option value="price-high">Precio: mayor a menor</option>
              <option value="name">Nombre</option>
            </select>
          </label>
        </div>

        {error ? (
          <div className="catalog-message catalog-error" role="alert">
            <span className="message-symbol">!</span>
            <div>
              <strong>No se pudo cargar la tienda</strong>
              <p>{error}. Intenta actualizar la página.</p>
            </div>
          </div>
        ) : loading ? (
          <div className="catalog-loading" aria-live="polite">
            <span className="loading-orbit" />
            <p>Preparando la selección</p>
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="catalog-message">
            <span className="message-symbol">⌕</span>
            <div>
              <strong>No encontramos productos</strong>
              <p>Prueba con otra búsqueda o cambia la categoría seleccionada.</p>
            </div>
            {(search || activeCategory !== null) && (
              <button
                type="button"
                className="text-action"
                onClick={() => {
                  setSearch("");
                  setActiveCategory(null);
                }}
              >
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="catalog-grid">
            {visibleProducts.map((product, index) => (
              <ScrollReveal key={product.id} delay={Math.min(index * 70, 350)}>
                <Link href={`/products/${product.id}`} className="product-tile">
                  <div className={`product-art tone-${product.category?.slug || "general"}`}>
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.nombre}
                        loading="lazy"
                        className="product-image"
                      />
                    ) : <img src={getProductImage(product.category?.slug, product.id)} alt={product.nombre} loading="lazy" className="product-image" />}
                    {product.category && (
                      <span className="product-category-tag">{product.category.name}</span>
                    )}
                    <span className="product-open" aria-hidden="true"><span>Ver pieza</span> ↗</span>
                  </div>
                  <div className="product-copy">
                    <div className="product-title-row">
                      <h3>{product.nombre}</h3>
                      <p className="product-price">{formatPrice(product.precio)}</p>
                    </div>
                    <div className="product-meta">
                      <span>{product.category?.name || "ProductStore"}</span>
                      <span className="product-detail-link">Descubrir <i aria-hidden="true">↗</i></span>
                    </div>
                  </div>
                </Link>
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
