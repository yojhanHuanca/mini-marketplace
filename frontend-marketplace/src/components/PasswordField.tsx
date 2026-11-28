"use client";

import { useState } from "react";

export default function PasswordField({
  id,
  name = "password",
  label = "Contraseña",
  value,
  onChange,
  minLength,
}: {
  id: string;
  name?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      <div className="password-input-wrap">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={name === "newPassword" ? "new-password" : "current-password"}
          required
          minLength={minLength}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {visible ? (
              <>
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5.4 0 9 7 9 7a17 17 0 0 1-3 3.9" />
                <path d="M6.2 6.2C4.1 7.6 3 10 3 12c0 0 3.6 7 9 7 1 0 2-.2 2.8-.6" />
              </>
            ) : (
              <>
                <path d="M2.8 12s3.5-6.8 9.2-6.8 9.2 6.8 9.2 6.8-3.5 6.8-9.2 6.8S2.8 12 2.8 12Z" />
                <circle cx="12" cy="12" r="2.7" />
              </>
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}
