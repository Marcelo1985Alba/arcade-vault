import type { Metadata } from "next";

import { GameLibrary } from "@/components/game-library";

// Wrapper mínimo de Server Component: solo existe para exportar metadata.
export const metadata: Metadata = {
  title: "Biblioteca",
};

export default function LibraryPage() {
  return <GameLibrary />;
}
