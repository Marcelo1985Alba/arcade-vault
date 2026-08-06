import type { Metadata } from "next";

import { HallOfFame } from "@/components/hall-of-fame";

// Wrapper mínimo de Server Component: solo existe para exportar metadata.
export const metadata: Metadata = {
  title: "Salón de la Fama",
};

export default function HallPage() {
  return <HallOfFame />;
}
