"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  appendScore,
  clearUser,
  normalizeName,
  readUser,
  writeUser,
  type SavedScore,
  type SessionUser,
} from "@/lib/session";

type SessionValue = {
  user: SessionUser | null;
  signIn: (name: string) => void;
  signOut: () => void;
  saveScore: (entry: Omit<SavedScore, "at">) => void;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  // Arranca siempre en null y se hidrata en useEffect: si leyéramos localStorage
  // durante el render, el HTML del servidor y el primer render del cliente no
  // coincidirían. El precio es un parpadeo de "Iniciar Sesión" en el nav.
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    // Hidratación desde localStorage: corre una única vez al montar y es la única
    // forma de leerlo sin romper el SSR. No hay cascada de renders que evitar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUser(readUser());
  }, []);

  const signIn = useCallback((name: string) => {
    const next: SessionUser = { name: normalizeName(name) };
    setUser(next);
    writeUser(next);
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    clearUser();
  }, []);

  const saveScore = useCallback((entry: Omit<SavedScore, "at">) => {
    appendScore({ ...entry, at: Date.now() });
  }, []);

  const value = useMemo<SessionValue>(
    () => ({ user, signIn, signOut, saveScore }),
    [user, signIn, signOut, saveScore],
  );

  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) {
    throw new Error("useSession debe usarse dentro de <SessionProvider>");
  }
  return value;
}
