import type { Category } from "@/types/product";

export default function ProductArtwork({
  category,
  name,
}: {
  category?: Category | null;
  name: string;
}) {
  const slug = category?.slug;

  return (
    <div
      className={`product-placeholder tone-${slug || "general"}`}
      role="img"
      aria-label={`Ilustración de ${name}`}
    >
      <span className="art-halo" />
      <svg className="artwork-svg" viewBox="0 0 240 190" fill="none" aria-hidden="true">
        {slug === "computadoras" && (
          <g>
            <rect x="42" y="31" width="156" height="106" rx="7" fill="#20345c" />
            <rect x="49" y="38" width="142" height="91" rx="3" fill="#dfe9fa" />
            <path d="M59 112h122V51H59z" fill="#315bd6" />
            <path d="M71 99c22-35 40-37 57-16 14 18 26 17 46-8v32H71z" fill="#c9ef69" />
            <path d="M27 143h186l-17 14H45z" fill="#20345c" />
            <path d="M91 138h58l7 7H84z" fill="#8e9cb0" />
          </g>
        )}
        {slug === "pantallas" && (
          <g>
            <rect x="30" y="24" width="180" height="117" rx="7" fill="#20345c" />
            <rect x="38" y="32" width="164" height="101" rx="3" fill="#e1e9f4" />
            <path d="M46 120c27-35 47-47 72-24 18 17 37 7 76-38v75H46z" fill="#315bd6" />
            <path d="M46 120c27-20 46-20 65-6 19 15 44 5 83-28v47H46z" fill="#c9ef69" />
            <path d="M106 141h28v24h-28z" fill="#526782" />
            <path d="M82 165h76v8H82z" fill="#20345c" />
          </g>
        )}
        {slug === "audio" && (
          <g>
            <path d="M54 108V91a66 66 0 0 1 132 0v17" stroke="#20345c" strokeWidth="14" strokeLinecap="round" />
            <rect x="43" y="91" width="35" height="66" rx="16" fill="#315bd6" />
            <rect x="162" y="91" width="35" height="66" rx="16" fill="#315bd6" />
            <rect x="51" y="101" width="18" height="44" rx="9" fill="#dfe9fa" />
            <rect x="171" y="101" width="18" height="44" rx="9" fill="#dfe9fa" />
            <path d="M78 146c14 23 37 28 57 18" stroke="#c9ef69" strokeWidth="8" strokeLinecap="round" />
          </g>
        )}
        {slug === "perifericos" && (
          <g>
            <rect x="23" y="60" width="145" height="78" rx="12" fill="#20345c" />
            <rect x="31" y="68" width="129" height="62" rx="7" fill="#dfe9fa" />
            {[0, 1, 2].map((row) => (
              <g key={row} fill="#60718c">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((key) => (
                  <rect key={key} x={39 + key * 15} y={76 + row * 14} width="9" height="8" rx="2" />
                ))}
              </g>
            ))}
            <rect x="76" y="120" width="39" height="5" rx="2" fill="#c9ef69" />
            <path d="M184 52c16 0 28 13 28 29v33c0 19-13 32-28 32s-28-13-28-32V81c0-16 12-29 28-29Z" fill="#315bd6" />
            <path d="M184 54v30" stroke="#dfe9fa" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
        {(slug === "accesorios" || !slug) && (
          <g>
            <path d="M74 45h92l21 25v80H53V70l21-25Z" fill="#20345c" />
            <path d="M74 45h92l21 25H53l21-25Z" fill="#415b82" />
            <rect x="72" y="83" width="96" height="49" rx="4" fill="#dfe9fa" />
            <path d="M84 119c18-26 39-29 57-12 9 8 17 10 27 7v18H72v-8c4 0 8-2 12-5Z" fill="#315bd6" />
            <circle cx="120" cy="106" r="10" fill="#c9ef69" />
          </g>
        )}
      </svg>
      <span className="placeholder-caption">{category?.name || "ProductStore"}</span>
    </div>
  );
}
