"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import AuthFrame from "@/components/AuthFrame";
import PasswordField from "@/components/PasswordField";
import type { ApiResponse, SessionUser } from "@/types/product";

type RegisterResult = ApiResponse<{ user: SessionUser }>;

export default function RegisterPage() {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, email, password }),
      });
      const result: RegisterResult = await response.json();
      if (!response.ok || !result.success) {
        setError(result.message || "No se pudo crear la cuenta.");
        return;
      }
      window.location.assign("/");
    } catch {
      setError("No se pudo conectar con el servidor. Intenta de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page-wrap">
      <AuthFrame
        eyebrow="Empieza por aquí"
        title="Crea tu cuenta"
        description="Regístrate como cliente para explorar el catálogo de ProductStore."
        imageSrc="https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1700&q=90"
      >
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="nombre">Nombre</label>
            <input
              id="nombre"
              name="name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={120}
              value={nombre}
              onChange={(event) => setNombre(event.target.value)}
              placeholder="Cómo te llamas"
            />
          </div>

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
            id="new-password"
            name="newPassword"
            label="Contraseña"
            minLength={8}
            value={password}
            onChange={setPassword}
          />
          <p className="password-hint">Usa al menos 8 caracteres.</p>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="auth-submit" type="submit" disabled={busy}>
            {busy ? "Creando cuenta…" : "Crear cuenta de cliente"}
            <span aria-hidden="true">↗</span>
          </button>
        </form>

        <p className="auth-switch">
          ¿Ya tienes cuenta? <Link href="/login">Iniciar sesión</Link>
        </p>
      </AuthFrame>
    </div>
  );
}
