"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { useSession } from "@/components/session-provider";

export function Nav() {
  const pathname = usePathname();
  const { user, signOut } = useSession();
  const [open, setOpen] = useState(false);

  const inHome = pathname === "/";
  // El detalle y el reproductor cuelgan de la biblioteca, igual que en el
  // hash-routing del template.
  const inLibrary =
    pathname === "/biblioteca" ||
    pathname.startsWith("/juego/") ||
    pathname.startsWith("/jugar/");
  const inHall = pathname === "/salon";
  const inAuth = pathname === "/auth";

  const close = () => setOpen(false);

  return (
    <>
      <nav className="av-nav">
        <Link className="logo" href="/" onClick={close}>
          <div className="logo-mark" aria-hidden="true" />
          <div className="logo-text neon-cyan">
            ARCADE <span className="neon-magenta">VAULT</span>
          </div>
        </Link>

        <div className="links">
          <Link className={inHome ? "active" : ""} href="/">
            Inicio
          </Link>
          <Link className={inLibrary ? "active" : ""} href="/biblioteca">
            Biblioteca
          </Link>
          <Link className={inHall ? "active" : ""} href="/salon">
            Salón de la Fama
          </Link>
        </div>

        <div className="spacer" />

        <div className="coin-counter">
          <span className="coin" aria-hidden="true" />
          <span>CRÉDITOS · 03</span>
        </div>

        {user ? (
          <button
            type="button"
            className="btn ghost auth-btn"
            onClick={signOut}
          >
            {user.name} ▾
          </button>
        ) : (
          <Link className="btn auth-btn" href="/auth">
            Iniciar Sesión
          </Link>
        )}

        <button
          type="button"
          className="btn ghost hamburger"
          aria-label="Menú"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          ≡
        </button>
      </nav>

      <div
        className={`av-mobile-backdrop${open ? " open" : ""}`}
        onClick={close}
        aria-hidden="true"
      />

      <aside className={`av-mobile-panel${open ? " open" : ""}`}>
        <div className="pixel neon-cyan" style={{ fontSize: 11, marginBottom: 16 }}>
          MENÚ
        </div>
        <Link className={inHome ? "active" : ""} href="/" onClick={close}>
          Inicio
        </Link>
        <Link className={inLibrary ? "active" : ""} href="/biblioteca" onClick={close}>
          Biblioteca
        </Link>
        <Link className={inHall ? "active" : ""} href="/salon" onClick={close}>
          Salón de la Fama
        </Link>
        <Link className={inAuth ? "active" : ""} href="/auth" onClick={close}>
          {user ? "Cuenta" : "Iniciar Sesión"}
        </Link>
        <div style={{ flex: 1 }} />
        <div
          className="pixel"
          style={{ fontSize: 9, color: "var(--ink-faint)", letterSpacing: "0.16em" }}
        >
          CRÉDITOS · 03
        </div>
      </aside>
    </>
  );
}
