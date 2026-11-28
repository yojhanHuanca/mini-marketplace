"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import ScrollReveal from "@/components/ScrollReveal";
import type { ApiResponse, Category, Product } from "@/types/product";

type ProductForm = {
  nombre: string;
  precio: string;
  descripcion: string;
  categoryId: string;
  imageUrl: string;
};

const emptyForm: ProductForm = {
  nombre: "",
  precio: "",
  descripcion: "",
  categoryId: "",
  imageUrl: "",
};

function formatPrice(price: number | string) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(Number(price));
}

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");

  const fetchProducts = useCallback(async () => {
    const response = await fetch("/api/products", { cache: "no-store" });
    const result: ApiResponse<Product[]> = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || "No se pudo cargar la lista de productos.");
    }
    setProducts(result.data);
  }, []);

  const fetchCategories = useCallback(async () => {
    const response = await fetch("/api/categories", { cache: "no-store" });
    const result: ApiResponse<Category[]> = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || "No se pudieron cargar las categorías.");
    }
    setCategories(result.data);
  }, []);

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCategories()])
      .catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : "No se pudo cargar el panel.");
      })
      .finally(() => setLoading(false));
  }, [fetchCategories, fetchProducts]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");

    const url = editingId === null ? "/api/products" : `/api/products/${editingId}`;
    try {
      const response = await fetch(url, {
        method: editingId === null ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: formData.nombre.trim(),
          precio: Number(formData.precio),
          descripcion: formData.descripcion.trim() || null,
          categoryId: formData.categoryId ? Number(formData.categoryId) : null,
          imageUrl: formData.imageUrl.trim() || null,
        }),
      });
      const result: ApiResponse<Product> = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "No se pudo guardar el producto.");
      }

      setFormData(emptyForm);
      setEditingId(null);
      setNotice(editingId === null ? "Producto creado y guardado." : "Cambios guardados.");
      await fetchProducts();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "No se pudo guardar el producto.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product: Product) => {
    setFormData({
      nombre: product.nombre,
      precio: String(product.precio),
      descripcion: product.descripcion || "",
      categoryId: product.categoryId ? String(product.categoryId) : "",
      imageUrl: product.imageUrl || "",
    });
    setEditingId(product.id);
    setError("");
    setNotice("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`¿Eliminar “${product.nombre}” del catálogo?`)) return;

    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
      const result: ApiResponse<null> = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "No se pudo eliminar el producto.");
      }
      setProducts((current) => current.filter((item) => item.id !== product.id));
      if (editingId === product.id) {
        setEditingId(null);
        setFormData(emptyForm);
      }
      setNotice("Producto retirado del catálogo.");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "No se pudo eliminar el producto.");
    }
  };

  const cancelEditing = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setError("");
    setNotice("");
  };

  const filteredProducts = products.filter((product) =>
    `${product.nombre} ${product.category?.name || ""}`
      .toLocaleLowerCase("es")
      .includes(search.trim().toLocaleLowerCase("es")),
  );

  if (loading) {
    return (
      <div className="admin-loading">
        <span className="loading-orbit" />
        <p>Preparando el espacio de administración</p>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <section className="admin-heading">
        <div>
          <p className="section-kicker">Panel de control</p>
          <h1>Administra tu catálogo.</h1>
          <p>Actualiza productos, imágenes y categorías desde un solo lugar.</p>
        </div>
        <div className="admin-heading-mark" aria-hidden="true">
          <span>PS</span>
          <i />
        </div>
      </section>

      <div className="admin-stats">
        <div className="admin-stat">
          <span>Productos publicados</span>
          <strong>{products.length.toString().padStart(2, "0")}</strong>
        </div>
        <div className="admin-stat">
          <span>Categorías activas</span>
          <strong>{categories.length.toString().padStart(2, "0")}</strong>
        </div>
        <div className="admin-stat admin-stat-note">
          <span>Estado del catálogo</span>
          <strong><i /> Sincronizado</strong>
        </div>
      </div>

      <div className="admin-workspace">
        <ScrollReveal className="admin-form-column">
          <div className="admin-panel admin-form-panel">
            <div className="panel-heading">
              <div>
                <p className="section-kicker">Editor de catálogo</p>
                <h2>{editingId === null ? "Añadir producto" : "Editar producto"}</h2>
              </div>
              {editingId !== null && <span className="editing-badge">Editando #{editingId}</span>}
            </div>

            <form onSubmit={handleSubmit} className="admin-form">
              <div className="form-field">
                <label htmlFor="product-name">Nombre del producto</label>
                <input
                  id="product-name"
                  type="text"
                  required
                  maxLength={100}
                  placeholder="Ej. Audífonos inalámbricos"
                  value={formData.nombre}
                  onChange={(event) => setFormData({ ...formData, nombre: event.target.value })}
                />
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="product-price">Precio (S/)</label>
                  <input
                    id="product-price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={formData.precio}
                    onChange={(event) => setFormData({ ...formData, precio: event.target.value })}
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="product-category">Categoría</label>
                  <select
                    id="product-category"
                    required
                    value={formData.categoryId}
                    onChange={(event) => setFormData({ ...formData, categoryId: event.target.value })}
                  >
                    <option value="" disabled>Selecciona una</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>{category.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="product-image">Imagen del producto</label>
                <input
                  id="product-image"
                  type="url"
                  placeholder="https://..."
                  value={formData.imageUrl}
                  onChange={(event) => setFormData({ ...formData, imageUrl: event.target.value })}
                />
                <span className="field-hint">Pega una URL pública de imagen.</span>
              </div>

              <div className="form-field">
                <label htmlFor="product-description">Descripción</label>
                <textarea
                  id="product-description"
                  rows={4}
                  maxLength={2000}
                  placeholder="Describe brevemente el producto y lo que lo hace útil."
                  value={formData.descripcion}
                  onChange={(event) => setFormData({ ...formData, descripcion: event.target.value })}
                />
              </div>

              {error && <p className="form-error" role="alert">{error}</p>}
              {notice && <p className="form-notice" role="status">{notice}</p>}

              <div className="admin-form-actions">
                <button className="admin-submit" type="submit" disabled={saving || categories.length === 0}>
                  {saving ? "Guardando…" : editingId === null ? "Publicar producto" : "Guardar cambios"}
                  <span aria-hidden="true">↗</span>
                </button>
                {editingId !== null && (
                  <button className="admin-cancel" type="button" onClick={cancelEditing}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>
        </ScrollReveal>

        <ScrollReveal className="admin-list-column" delay={100}>
          <div className="admin-panel admin-list-panel">
            <div className="panel-heading list-heading">
              <div>
                <p className="section-kicker">Inventario</p>
                <h2>Productos publicados</h2>
              </div>
              <label className="admin-search">
                <span className="sr-only">Buscar en el catálogo</span>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m16 16 4 4" /></svg>
                <input
                  type="search"
                  placeholder="Buscar producto"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </label>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="admin-empty">
                <span className="message-symbol">⌕</span>
                <strong>{products.length === 0 ? "Aún no hay productos" : "No hay coincidencias"}</strong>
                <p>{products.length === 0 ? "Crea el primer producto con el formulario." : "Prueba con otro término de búsqueda."}</p>
              </div>
            ) : (
              <div className="inventory-table-wrap">
                <table className="inventory-table">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Categoría</th>
                      <th>Precio</th>
                      <th className="actions-cell">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <div className="inventory-product">
                            {product.imageUrl ? (
                              <img src={product.imageUrl} alt="" loading="lazy" />
                            ) : (
                              <span className="inventory-product-placeholder">
                                {product.category?.name?.slice(0, 1) || "P"}
                              </span>
                            )}
                            <div>
                              <strong>{product.nombre}</strong>
                              <span>#{product.id}</span>
                            </div>
                          </div>
                        </td>
                        <td><span className="inventory-category">{product.category?.name || "Sin categoría"}</span></td>
                        <td className="inventory-price">{formatPrice(product.precio)}</td>
                        <td className="actions-cell">
                          <button type="button" className="table-action" onClick={() => handleEdit(product)}>Editar</button>
                          <button type="button" className="table-action table-action-delete" onClick={() => void handleDelete(product)}>Eliminar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
}
