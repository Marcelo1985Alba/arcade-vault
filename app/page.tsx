"use client";

import { useMemo, useState } from "react";

// Datos de references/templates/data.jsx. Son mock: cuando exista la fuente real
// de juegos, esto sale de acá.
type Game = {
  id: string;
  title: string;
  short: string;
  cat: string;
  cover: string;
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
};

const GAMES: Game[] = [
  {
    id: "bloque-buster",
    title: "BLOQUE BUSTER",
    short: "Rebota la pelota y destruye muros de neón.",
    cat: "ARCADE",
    cover: "cover-bricks",
    color: "cyan",
    best: 28450,
  },
  {
    id: "caida",
    title: "CAÍDA",
    short: "Encaja las piezas antes de que el techo te aplaste.",
    cat: "PUZZLE",
    cover: "cover-tetro",
    color: "magenta",
    best: 184220,
  },
  {
    id: "serpentina",
    title: "SERPENTINA",
    short: "Crece sin morder tu propia cola.",
    cat: "ARCADE",
    cover: "cover-snake",
    color: "green",
    best: 7820,
  },
  {
    id: "gloton",
    title: "GLOTÓN",
    short: "Devora puntos y escapa de los fantasmas.",
    cat: "ARCADE",
    cover: "cover-glot",
    color: "yellow",
    best: 96400,
  },
  {
    id: "invasores",
    title: "INVASORES",
    short: "Defiende el planeta de filas alienígenas.",
    cat: "SHOOTER",
    cover: "cover-invaders",
    color: "green",
    best: 54190,
  },
  {
    id: "rocas",
    title: "ROCAS",
    short: "Pulveriza asteroides en gravedad cero.",
    cat: "SHOOTER",
    cover: "cover-rocas",
    color: "yellow",
    best: 41200,
  },
  {
    id: "ranaria",
    title: "RANARIA",
    short: "Cruza la autopista de pixeles.",
    cat: "ARCADE",
    cover: "cover-rana",
    color: "green",
    best: 18900,
  },
  {
    id: "duelo-pixel",
    title: "DUELO PIXEL",
    short: "Dos paletas. Una pelota. Reflejos máximos.",
    cat: "VERSUS",
    cover: "cover-duelo",
    color: "cyan",
    best: 24,
  },
];

const CATS = ["TODOS", "ARCADE", "PUZZLE", "SHOOTER", "VERSUS"];

function GameCard({ game }: { game: Game }) {
  const accent =
    game.color === "magenta" ? " magenta" : game.color === "yellow" ? " yellow" : "";

  return (
    <div className="card">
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
          <button className={`btn${accent}`} type="button">
            JUGAR
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("TODOS");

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
    <main className="av-main fade-in">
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
    </main>
  );
}
