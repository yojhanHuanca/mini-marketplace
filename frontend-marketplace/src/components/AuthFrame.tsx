import type { ReactNode } from "react";

export default function AuthFrame({
  eyebrow,
  title,
  description,
  imageSrc = "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1700&q=90",
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  imageSrc?: string;
  children: ReactNode;
}) {
  return (
    <section className="auth-layout">
      <div className="auth-story">
        <div className="auth-story-photo" aria-hidden="true">
          <img
            src={imageSrc}
            alt=""
          />
          <span className="auth-story-photo-shade" />
        </div>
        <div className="auth-story-top">
          <span className="auth-story-wordmark">productstore<span>.</span></span>
          <span className="auth-story-edition">OBJETOS PARA TUS IDEAS / 01</span>
        </div>
        <div className="auth-story-content">
          <p className="auth-eyebrow">{eyebrow}</p>
          <h1>Conecta con lo que te <span>mueve.</span></h1>
          <p className="auth-story-copy">
            Tecnología seleccionada para acompañar tus proyectos, tus pausas y
            todo lo que quieres hacer después.
          </p>
          <div className="auth-story-foot">
            <span className="auth-story-line" />
            <span>ProductStore · Tecnología para cada día</span>
          </div>
        </div>
        <div className="auth-story-note">
          <span className="auth-note-index">PS / 01</span>
          <span>Una mejor elección<br />empieza con inspiración.</span>
          <i aria-hidden="true">↗</i>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-topline">
          <span>PRODUCTSTORE / CUENTA</span>
          <span>ACCESO DE CLIENTE <i aria-hidden="true">01</i></span>
        </div>
        <div className="auth-form-heading">
          <p className="section-kicker">Tu espacio en ProductStore</p>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        {children}
      </div>
    </section>
  );
}
