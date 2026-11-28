"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import AuthFrame from "@/components/AuthFrame";
import PasswordField from "@/components/PasswordField";
import type { ApiResponse, SessionUser } from "@/types/product";

type LoginResult = ApiResponse<{ user: SessionUser }>;

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result: LoginResult = await response.json();
      if (!response.ok || !result.success) {
        setError(result.message || "No se pudo iniciar sesión.");
        return;
      }

      const requestedPath = new URLSearchParams(window.location.search).get("next");
      const safePath =
        requestedPath?.startsWith("/") &&
        !requestedPath.startsWith("//") &&
        (!requestedPath.startsWith("/admin") || result.data.user.role === "ADMIN");
      const destination = safePath
        ? requestedPath!
        : result.data.user.role === "ADMIN"
          ? "/admin"
          : "/";
      window.location.assign(destination);
    } catch {
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page-wrap login-page">
      <AuthFrame
        eyebrow="Bienvenido de vuelta"
        title="Inicia sesión"
        description="Ingresa a tu cuenta para continuar explorando la tienda."
        imageSrc="https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1700&q=90"
      >
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="tu@correo.com"
            />
          </div>

          <PasswordField
            id="password"
            value={password}
            onChange={setPassword}
          />

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? "Ingresando…" : "Ingresar a mi cuenta"}
            <span aria-hidden="true">↗</span>
          </button>
        </form>

        <p className="auth-switch">
          ¿Aún no tienes cuenta? <Link href="/register">Crear cuenta</Link>
        </p>
      </AuthFrame>
    </div>
  );
}
