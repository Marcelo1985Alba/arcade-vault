// Sesión falsa persistida en localStorage. No hay backend ni autenticación real:
// el login no valida nada, solo guarda un nombre.
//
// Toda lectura y escritura va dentro de try/catch porque localStorage puede estar
// deshabilitado (modo privado, cookies bloqueadas). Sin persistencia la app sigue
// funcionando en memoria.

export type SessionUser = {
  /** Siempre en mayúsculas y cortado a 10 caracteres. Ver normalizeName(). */
  name: string;
};

export type SavedScore = {
  game: string;
  score: number;
  name: string;
  at: number;
};

/** Claves de localStorage, idénticas a las de references/templates/app.jsx. */
export const USER_KEY = "av_user";
export const SCORES_KEY = "av_scores";

export const MAX_NAME_LENGTH = 10;
export const DEFAULT_NAME = "PLAYER1";

/**
 * Normaliza el nombre del jugador: mayúsculas, máximo 10 caracteres, y PLAYER1
 * si viene vacío. Es el fallback del template — en un MVP visual no se validan
 * formularios.
 */
export function normalizeName(name: string): string {
  return (name.trim() || DEFAULT_NAME).toUpperCase().slice(0, MAX_NAME_LENGTH);
}

export function readUser(): SessionUser | null {
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      typeof (parsed as SessionUser).name === "string"
    ) {
      return { name: (parsed as SessionUser).name };
    }
    return null;
  } catch {
    return null;
  }
}

export function writeUser(user: SessionUser): void {
  try {
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // localStorage no disponible: la sesión vive solo en memoria.
  }
}

export function clearUser(): void {
  try {
    window.localStorage.removeItem(USER_KEY);
  } catch {
    // Idem.
  }
}

/**
 * Agrega una puntuación al historial. Nadie lo lee todavía: cierra el flujo del
 * modal de fin y deja los datos listos para cuando existan leaderboards reales.
 */
export function appendScore(entry: SavedScore): void {
  try {
    const raw = window.localStorage.getItem(SCORES_KEY);
    const all: unknown = JSON.parse(raw || "[]");
    const list = Array.isArray(all) ? all : [];
    list.push(entry);
    window.localStorage.setItem(SCORES_KEY, JSON.stringify(list));
  } catch {
    // Idem.
  }
}
