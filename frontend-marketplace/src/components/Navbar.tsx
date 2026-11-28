"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { ApiResponse, SessionUser } from "@/types/product";

type SessionResponse = ApiResponse<{ user: SessionUser }>;

export default function Navbar() {
  const pathname = usePathname();
  const isAccountRoute = ["/login", "/register"].includes(
    pathname?.replace(/\/+$/, "") || "",
  );
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (isAccountRoute) {
      setReady(true);
      return;
    }

    const readSession = async () => {
      try {
        const response = await fetch("/api/auth/me", { cache: "no-store" });
        if (response.ok) {
          const result: SessionResponse = await response.json();
          if (result.success) setUser(result.data.user);
        }
      } catch {
        setUser(null);
      } finally {
        setReady(true);
      }
    };

    void readSession();
  }, [isAccountRoute]);

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // The navigation below still clears the current view if the request fails.
    } finally {
      window.location.assign("/login");
    }
  };

  if (isAccountRoute) return null;

  return (
    <header className="site-header">
      <div className="site-topline">
        <span>LIMA, PERÚ <i aria-hidden="true">·</i> TECNOLOGÍA PARA EL DÍA A DÍA</span>
        <span>PRODUCTSTORE / EST. 2026</span>
      </div>
      <div className="site-nav">
        <Link href="/" className="brand-lockup" aria-label="ProductStore, inicio">
          <span className="brand-symbol" aria-hidden="true">
            <span>PS</span>
          </span>
          <span className="brand-name">productstore<span>.</span></span>
        </Link>

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>

        <nav className={`nav-actions ${menuOpen ? "is-open" : ""}`} aria-label="Navegación principal">
          <Link href="/#catalogo" className="nav-link" onClick={() => setMenuOpen(false)}>
            Catálogo
          </Link>
          <Link href="/#colecciones" className="nav-link" onClick={() => setMenuOpen(false)}>
            Colecciones
          </Link>
          {user?.role === "ADMIN" && (
            <Link href="/admin" className="nav-link" onClick={() => setMenuOpen(false)}>
              Administración
            </Link>
          )}

          <span className="nav-divider" aria-hidden="true" />

          {ready && user ? (
            <div className="account-actions">
              <span className="account-name">
                <span className="account-avatar" aria-hidden="true">{user.nombre.slice(0, 1).toUpperCase()}</span>
                {user.nombre}
              </span>
              <button type="button" className="nav-logout" onClick={logout}>
                Cerrar sesión <span aria-hidden="true">↗</span>
              </button>
            </div>
          ) : ready ? (
            <div className="guest-actions">
              <Link href="/login" className="nav-link" onClick={() => setMenuOpen(false)}>
                Ingresar
              </Link>
              <Link href="/register" className="nav-register" onClick={() => setMenuOpen(false)}>
                Crear cuenta
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          ) : (
            <span className="nav-session-loading" aria-label="Cargando sesión" />
          )}
        </nav>
      </div>
    </header>
  );
}
