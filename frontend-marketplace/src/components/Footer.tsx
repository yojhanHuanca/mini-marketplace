"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function Footer() {
  const pathname = usePathname();
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useEffect(() => {
    setCurrentYear(new Date().getFullYear());
  }, []);

  const normalizedPath = pathname?.replace(/\/+$/, "");
  if (normalizedPath === "/login" || normalizedPath === "/register") return null;

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <span className="footer-brand">Product<span>Store</span></span>
        <span>
          {currentYear ? `© ${currentYear} ` : "© "}ProductStore. Todos los derechos reservados.
        </span>
      </div>
    </footer>
  );
}
