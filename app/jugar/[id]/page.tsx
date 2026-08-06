import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GamePlayer } from "@/components/game-player";
import { getGame } from "@/lib/games";

// Wrapper mínimo de Server Component: un Client Component no puede exportar
// metadata, y sin esto la pestaña heredaría el título del layout.
export const metadata: Metadata = {
  title: "Partida en curso",
};

export default async function PlayPage({ params }: PageProps<"/jugar/[id]">) {
  const { id } = await params;
  const game = getGame(id);
  if (!game) notFound();

  return <GamePlayer game={game} />;
}
