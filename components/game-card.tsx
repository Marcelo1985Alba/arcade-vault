"use client";

import Link from "next/link";
import { useRef } from "react";

import type { Game } from "@/lib/games";

export function GameCard({ game }: { game: Game }) {
  const tiltRef = useRef<HTMLAnchorElement>(null);

  const accent =
    game.color === "magenta" ? " magenta" : game.color === "yellow" ? " yellow" : "";

  const onMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = tiltRef.current;
    if (!el) return;
    // El bloque prefers-reduced-motion de globals.css no puede pisar un estilo
    // inline puesto por JS, así que el guard va acá.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `translateY(-6px) rotateX(${-py * 6}deg) rotateY(${px * 8}deg)`;
  };

  const onMouseLeave = () => {
    const el = tiltRef.current;
    if (!el) return;
    el.style.transform = "";
  };

  return (
    <Link
      ref={tiltRef}
      className="card"
      href={`/juego/${game.id}`}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      <div className="cover">
        <div className={`cover-bg ${game.cover}`} />
        <div className="label">{game.cat}</div>
      </div>
      <div className="meta">
        <div className="title">{game.title}</div>
        <div className="desc">{game.short}</div>
        <div className="row">
          <div className="score-badge">
            <span>MEJOR PUNTUACIÓN</span>
            <b>{game.best.toLocaleString("es-AR")}</b>
          </div>
          {/* Decorativo: la tarjeta entera ya es el enlace. Un <button> acá sería
              HTML inválido y dejaría dos destinos de teclado para la misma acción. */}
          <span className={`btn${accent}`}>JUGAR</span>
        </div>
      </div>
    </Link>
  );
}
