import type { Metadata } from "next";
import { Courier_Prime, JetBrains_Mono, Press_Start_2P } from "next/font/google";

import { Nav } from "@/components/nav";
import { SessionProvider } from "@/components/session-provider";
import { SiteFooter } from "@/components/site-footer";

import "./globals.css";

// Las mismas tres familias que cargaba references/templates/Arcade Vault.html
// desde Google Fonts, acá self-hosteadas por next/font.
const pressStart2P = Press_Start_2P({
  variable: "--font-press-start-2p",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const courierPrime = Courier_Prime({
  variable: "--font-courier-prime",
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Arcade Vault · Portal Retro",
  description:
    "Jugá online y competí por la mayor cantidad de puntos en el salón de la fama.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${pressStart2P.variable} ${jetbrainsMono.variable} ${courierPrime.variable}`}
    >
      <body>
        {/* Capas de fondo: grilla en perspectiva + scanlines + vignette, y grano encima. */}
        <div className="av-bg" aria-hidden="true" />
        <div className="av-noise" aria-hidden="true" />
        <div className="av-root">
          <SessionProvider>
            <Nav />
            <main className="av-main">{children}</main>
            <SiteFooter />
          </SessionProvider>
        </div>
      </body>
    </html>
  );
}
