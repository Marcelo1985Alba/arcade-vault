"use client";

import { useMemo, useState } from "react";

import { GameCard } from "@/components/game-card";
import { CATS, GAMES, type CatFilter } from "@/lib/games";

export default function Home() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CatFilter>("TODOS");

  const filtered = useMemo(
    () =>
      GAMES.filter(
        (g) =>
          (cat === "TODOS" || g.cat === cat) &&
          g.title.toLowerCase().includes(query.toLowerCase()),
      ),
    [query, cat],
  );

  return (
    <div className="fade-in">
      <section className="av-hero">
        <h1 className="flicker">ARCADE VAULT</h1>
        <div className="sub">
          INSERTA UNA MONEDA PARA JUGAR <span className="blink">_</span>
        </div>
      </section>

      <div className="av-filters">
        <div className="av-search">
          <span className="ico" aria-hidden="true">
            ⌕
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar un juego por nombre…"
            aria-label="Buscar un juego por nombre"
          />
        </div>
        <div className="av-chips">
          {CATS.map((c) => (
            <button
              key={c}
              type="button"
              className={`chip${cat === c ? " active" : ""}`}
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="av-grid">
        {filtered.map((g) => (
          <GameCard key={g.id} game={g} />
        ))}
        {filtered.length === 0 && (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: 80 }}>
            <div className="pixel neon-magenta" style={{ fontSize: 14, marginBottom: 12 }}>
              NO HAY RESULTADOS
            </div>
            <div style={{ color: "var(--ink-faint)" }}>
              Probá otra búsqueda o cambiá de categoría.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
