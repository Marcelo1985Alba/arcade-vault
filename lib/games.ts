// Catálogo mock, traducido de references/templates/data.jsx. Cuando exista una
// fuente real de juegos, esto sale de acá.
//
// Módulo neutro a propósito: sin "use client" ni "server-only". Lo importan las
// pantallas de los dos lados de la frontera server/client.

export type GameCategory = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
export type GameAccent = "cyan" | "magenta" | "yellow" | "green";

export type Game = {
  id: string;
  title: string;
  short: string;
  long: string;
  cat: GameCategory;
  cover: string;
  color: GameAccent;
  best: number;
  plays: string;
};

export type ScoreRow = {
  rank: number;
  name: string;
  score: number;
  date: string;
};

/** Fila del ticker "ACTIVIDAD EN VIVO" de la landing. */
export type ActivityRow = {
  player: string;
  game: string;
  score: number;
  /** Texto fijo, "hace 2 min". Nunca sale de Date.now(): rompería la hidratación. */
  ago: string;
  accent: GameAccent;
};

/** Fila del top de jugadores de la landing. */
export type TopPlayerRow = {
  rank: number;
  name: string;
  score: number;
};

/** Estado del chip activo en la biblioteca. */
export type CatFilter = "TODOS" | GameCategory;

export const GAMES: Game[] = [
  {
    id: "bloque-buster",
    title: "BLOQUE BUSTER",
    short: "Rebota la pelota y destruye muros de neón.",
    long: "Pilota una nave-paleta y rebota un núcleo de plasma para pulverizar muros de bloques cromáticos. Cada nivel reorganiza la grilla en patrones imposibles. ¿Hasta dónde llegará tu racha?",
    cat: "ARCADE",
    cover: "cover-bricks",
    color: "cyan",
    best: 28450,
    plays: "12.4K",
  },
  {
    id: "caida",
    title: "CAÍDA",
    short: "Encaja las piezas antes de que el techo te aplaste.",
    long: "Piezas geométricas descienden desde la oscuridad. Rótalas, encástralas y limpia líneas para sobrevivir. La velocidad aumenta sin piedad cada 10 líneas.",
    cat: "PUZZLE",
    cover: "cover-tetro",
    color: "magenta",
    best: 184220,
    plays: "31.8K",
  },
  {
    id: "serpentina",
    title: "SERPENTINA",
    short: "Crece sin morder tu propia cola.",
    long: "Una serpiente de luz recorre la grilla buscando núcleos magenta. Cada bocado la alarga y la hace más veloz. Un movimiento en falso y se devora a sí misma.",
    cat: "ARCADE",
    cover: "cover-snake",
    color: "green",
    best: 7820,
    plays: "9.1K",
  },
  {
    id: "gloton",
    title: "GLOTÓN",
    short: "Devora puntos y escapa de los fantasmas.",
    long: "Un círculo glotón patrulla un laberinto coleccionando puntos luminosos. Cuatro espectros lo persiguen, pero cada cierto tiempo aparece una píldora que invierte los papeles.",
    cat: "ARCADE",
    cover: "cover-glot",
    color: "yellow",
    best: 96400,
    plays: "27.2K",
  },
  {
    id: "invasores",
    title: "INVASORES",
    short: "Defiende el planeta de filas alienígenas.",
    long: "Olas de pixeles hostiles descienden formación tras formación. Mueve tu cañón en horizontal y abre fuego con precisión, antes de que toquen la superficie.",
    cat: "SHOOTER",
    cover: "cover-invaders",
    color: "green",
    best: 54190,
    plays: "18.0K",
  },
  {
    id: "rocas",
    title: "ROCAS",
    short: "Pulveriza asteroides en gravedad cero.",
    long: "Tu nave triangular flota en vacío absoluto. Dispara y rota para dividir rocas en fragmentos cada vez más pequeños. Cuidado con los OVNIs en el horizonte.",
    cat: "SHOOTER",
    cover: "cover-rocas",
    color: "yellow",
    best: 41200,
    plays: "15.6K",
  },
  {
    id: "ranaria",
    title: "RANARIA",
    short: "Cruza la autopista de pixeles.",
    long: "Salta entre carriles de coches a toda velocidad y troncos a la deriva en el río. Llega a los nenúfares antes de que se acabe el tiempo.",
    cat: "ARCADE",
    cover: "cover-rana",
    color: "green",
    best: 18900,
    plays: "6.4K",
  },
  {
    id: "duelo-pixel",
    title: "DUELO PIXEL",
    short: "Dos paletas. Una pelota. Reflejos máximos.",
    long: "El duelo más puro: dos paletas verticales se enfrentan por rebotar una pelota luminosa. Modo solitario contra la CPU o partida local a dos jugadores.",
    cat: "VERSUS",
    cover: "cover-duelo",
    color: "cyan",
    best: 24,
    plays: "4.2K",
  },
];

export const CATS: readonly CatFilter[] = [
  "TODOS",
  "ARCADE",
  "PUZZLE",
  "SHOOTER",
  "VERSUS",
];

/** Pool de nombres para seededScores. */
export const PLAYERS: string[] = [
  "PX_KAI",
  "NEONFOX",
  "Z3R0COOL",
  "M00NRYU",
  "VAULT_07",
  "GLITCHA",
  "ATARI_KID",
  "CYBER_LU",
  "MAGENTA88",
  "SCANLINE",
  "BIT_LORD",
  "ARKADYA",
  "DROID_X",
  "RGB_QUEEN",
  "PIXEL_DAD",
  "RETROVIRA",
  "VECTORX",
  "JOY_STK",
];

export function getGame(id: string): Game | undefined {
  return GAMES.find((g) => g.id === id);
}

/**
 * Tabla de puntuaciones determinista. Conserva el LCG del template para que
 * servidor y cliente rendericen exactamente las mismas filas: con Math.random()
 * habría error de hidratación.
 */
export function seededScores(seed: number, count = 12): ScoreRow[] {
  let s = seed;
  const rand = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const used = new Set<string>();
  const rows: ScoreRow[] = [];

  for (let i = 0; i < count; i++) {
    let name = "";
    do {
      name = PLAYERS[Math.floor(rand() * PLAYERS.length)];
    } while (used.has(name) && used.size < PLAYERS.length);
    used.add(name);

    const base = Math.floor(50000 + rand() * 250000);
    const score = base - i * Math.floor(2000 + rand() * 4000);
    const day = String(1 + Math.floor(rand() * 28)).padStart(2, "0");
    const mon = String(1 + Math.floor(rand() * 12)).padStart(2, "0");

    rows.push({
      rank: i + 1,
      name,
      score: Math.max(score, 1000),
      date: `${day}/${mon}/2026`,
    });
  }

  return rows
    .sort((a, b) => b.score - a.score)
    .map((r, i) => ({ ...r, rank: i + 1 }));
}

// Seeds propios de la landing, distintos de los del detalle (id.length * 17 + 3)
// y del salón (id.length * 23 + 7), para que las tablas no se repitan entre
// pantallas.
const ACTIVITY_SEED = 1301;
const TOP_PLAYERS_SEED = 2711;

/** Mismo LCG que seededScores: mismo seed, mismas filas en servidor y cliente. */
function lcg(seed: number): () => number {
  let s = seed;
  return () => (s = (s * 9301 + 49297) % 233280) / 233280;
}

/**
 * Últimas partidas del ticker de la landing. Los juegos salen del catálogo real:
 * anunciar partidas de juegos que no están en la biblioteca sería una
 * contradicción a un click de distancia.
 */
export function recentActivity(count = 7): ActivityRow[] {
  const rand = lcg(ACTIVITY_SEED);
  const used = new Set<string>();
  const rows: ActivityRow[] = [];
  let minutes = 0;

  for (let i = 0; i < count; i++) {
    let player = "";
    do {
      player = PLAYERS[Math.floor(rand() * PLAYERS.length)];
    } while (used.has(player) && used.size < PLAYERS.length);
    used.add(player);

    const game = GAMES[Math.floor(rand() * GAMES.length)];
    // Estrictamente creciente: la fila de más abajo es siempre la más vieja.
    minutes += 2 + Math.floor(rand() * 7);

    rows.push({
      player,
      game: game.title,
      score: 5000 + Math.floor(rand() * 195000),
      ago: `hace ${minutes} min`,
      accent: game.color,
    });
  }

  return rows;
}

/** Top de jugadores del día. Sale decreciente por construcción, sin sort. */
export function topPlayers(count = 5): TopPlayerRow[] {
  const rand = lcg(TOP_PLAYERS_SEED);
  const used = new Set<string>();
  const rows: TopPlayerRow[] = [];
  let score = 300000 + Math.floor(rand() * 60000);

  for (let i = 0; i < count; i++) {
    let name = "";
    do {
      name = PLAYERS[Math.floor(rand() * PLAYERS.length)];
    } while (used.has(name) && used.size < PLAYERS.length);
    used.add(name);

    rows.push({ rank: i + 1, name, score });
    score = Math.max(score - (30000 + Math.floor(rand() * 40000)), 5000);
  }

  return rows;
}
