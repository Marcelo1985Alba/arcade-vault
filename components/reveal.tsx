"use client";

import { useEffect, useRef, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Única isla client de la landing: agrega la clase `in` cuando la sección entra
 * en viewport. El resto de la Home es HTML de servidor.
 *
 * `.reveal` arranca en `opacity: 0`, así que con reduced motion se marca `in` de
 * entrada y no se observa nada: la regla CSS sola no alcanza si el contenido
 * depende de una clase que JS nunca agrega.
 */
export function Reveal({ children, className }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.classList.add("in");
      return;
    }

    // Si al montar la sección ya quedó por encima del viewport (restauración de
    // scroll al recargar, o un salto a un ancla) el observer no la va a ver
    // nunca y quedaría invisible para siempre.
    if (el.getBoundingClientRect().bottom < 0) {
      el.classList.add("in");
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className={className ? `reveal ${className}` : "reveal"}>
      {children}
    </section>
  );
}
