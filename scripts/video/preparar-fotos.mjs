/**
 * Prepara las fotos de la página a partir de las fotos reales del Mercado Grau (scripts/video/originales):
 * recorta a 4:3 dejando fuera precios, teléfonos y carteles de terceros, y las comprime a WebP.
 * Salida: apps/web/public/fotos/*.webp
 *
 * Cada recorte es [x, y, ancho, alto] en píxeles de la foto original. Para cambiar una foto, reemplaza el
 * original (mismo nombre o ajusta `ORIGEN`) y corre:  node scripts/video/preparar-fotos.mjs
 * Requiere ffmpeg instalado.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const origen = join(aqui, "originales");
const salida = join(aqui, "../../apps/web/public/fotos");
mkdirSync(salida, { recursive: true });

const FOTOS = {
  // nombre: [archivo original, recorte [x, y, w, h] o null para entera]
  grau: ["grau.webp", [40, 0, 588, 441]], //   entrada del Centro Comercial Grau
  verduras: ["pasillo.webp", null], //         pasillo con zanahorias y verduras
  papas: ["papas.png", [0, 166, 417, 313]], //  sacos y montones de papas (sin el cartel del puesto)
  pollo: ["pollos.webp", [0, 167, 495, 371]], // puesto de pollos
  pescados: ["pescados.webp", [0, 0, 1600, 1200]], // vendedor con pescados
  frutas: ["frutas.webp", [0, 75, 394, 295]], //  frutas (sin los carteles con precio)
  bolsa: ["bolsa.webp", null], //               compradora con su bolsa de rafia a cuadros
};

for (const [nombre, [archivo, c]] of Object.entries(FOTOS)) {
  const filtros = [c ? `crop=${c[2]}:${c[3]}:${c[0]}:${c[1]}` : null, "scale='min(1000,iw)':-2:flags=lanczos"].filter(Boolean).join(",");
  execFileSync(
    "ffmpeg",
    ["-y", "-loglevel", "error", "-i", join(origen, archivo), "-vf", filtros, "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", join(salida, `${nombre}.webp`)],
    { stdio: "inherit" },
  );
  console.log(nombre, "ok");
}
