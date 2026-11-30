import type { Metadata, Viewport } from "next";
import { Caveat, Fredoka, Mona_Sans } from "next/font/google";
import { MARCA } from "@illari/ui";
import "@illari/ui/tokens.css";
import "./globals.css";
import "./efectos.css";
import "./secciones.css";
import "./interactivo.css";
import "./video.css";
import "./fotos.css";
import "./tipografia.css";
import "./vivo.css";

// Letra pedida por la dueña: la de landonorris.com, que es Mona Sans (variable: peso 200–900 y ancho 75–125).
// Titulares en mayúsculas pesadas y texto en peso normal; Caveat queda como toque a mano.
const titulo = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-titulo", display: "swap" });
const texto = Mona_Sans({ subsets: ["latin"], axes: ["wdth"], variable: "--font-texto", display: "swap" });
const mano = Caveat({ subsets: ["latin"], variable: "--font-mano", display: "swap" });
// El logo "la i-sol" sigue en Fredoka 600: es la marca decidida por la dueña y el sol está medido para esa letra.
const logo = Fredoka({ subsets: ["latin"], weight: "600", variable: "--font-logo", display: "swap" });

export const metadata: Metadata = {
  title: `${MARCA.nombre} — tu mercado del ${MARCA.mercado}, hecho por nosotras`,
  description:
    "Duerme un ratito más: vamos al Mercado Grau por ti. Escogemos tu fruta, tu verdura y tu pollo como para nuestra mesa y te los llevamos a casa, en Tacna.",
  openGraph: {
    title: `${MARCA.nombre} — hoy vamos al mercado por ti`,
    description: MARCA.lema,
    locale: "es_PE",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#fbfaf4",
  width: "device-width",
  initialScale: 1,
};

// Si ya viste la bienvenida en esta visita, se oculta antes de pintar la página (sin parpadeo).
const SCRIPT_BIENVENIDA = `try{if(sessionStorage.getItem("illari:bienvenida")==="1")document.documentElement.dataset.bienvenida="vista"}catch(e){}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-PE" suppressHydrationWarning className={`${titulo.variable} ${texto.variable} ${mano.variable} ${logo.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_BIENVENIDA }} />
        <noscript>
          <style>{`.bienvenida{display:none!important}`}</style>
        </noscript>
        <a className="saltar" href="#contenido">
          Ir al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
