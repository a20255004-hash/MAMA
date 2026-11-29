/**
 * Prepara las fotos de la página a partir de las fotos reales del Mercado Grau (scripts/video/originales):
 *   1. Recorta dejando fuera precios, teléfonos y carteles de terceros.
 *   2. Las mejora: quita el ruido de la compresión, las agranda con Lanczos hasta 1600 px de ancho y las afina.
 *      (Es un escalado de calidad, no inventa detalle: una foto de 400 px nunca será una foto de 2K real.)
 *   3. Guarda WebP en apps/web/public/fotos/*.webp y, para los videos, un máster 16:9 de 2560×1440 en
 *      scripts/video/.cache/hd/*.png (la foto entera sobre su propio fondo desenfocado: así las fotos
 *      verticales no se estiran ni se recortan hasta quedar borrosas).
 *
 * Cada recorte es [x, y, ancho, alto] en píxeles de la foto original. Para cambiar una foto, reemplaza el
 * original (mismo nombre o ajusta el mapa) y corre:  node scripts/video/preparar-fotos.mjs
 * Requiere ffmpeg instalado.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const origen = join(aqui, "originales");
const salida = join(aqui, "../../apps/web/public/fotos");
const maestros = join(aqui, ".cache/hd");
mkdirSync(salida, { recursive: true });
mkdirSync(maestros, { recursive: true });

const FOTOS = {
  // nombre: [archivo original, recorte [x, y, w, h] o null para entera, ¿sale en la web?]
  grau: ["grau.webp", [40, 0, 588, 441], true], //          entrada del Centro Comercial Grau
  verduras: ["pasillo.webp", null, true], //                pasillo con zanahorias y verduras
  papas: ["papas.png", [0, 250, 417, 229], true], //        sacos y montones de papas (sin los carteles con teléfono)
  pollo: ["pollos.webp", [0, 292, 495, 300], true], //      puesto de pollos (debajo del cartel con teléfono)
  pescados: ["pescados.webp", [200, 740, 1000, 464], true], // solo los pescados (sin las caras de las vendedoras)
  frutas: ["frutas.webp", [0, 125, 394, 245], true], //     frutas (sin los carteles con precio)
  bolsa: ["bolsa.webp", [100, 478, 560, 420], true], //      la bolsa de rafia a cuadros (sin la cara de la compradora)
  carnes: ["carne.webp", [180, 0, 559, 415], true], //      carnicería (sin el teléfono de la esquina)
  huevos: ["huevos.webp", [0, 150, 495, 371], true], //     huevos de gallina y de codorniz
  abarrotes: ["abarrotes.png", [0, 150, 399, 299], true], // puesto de abarrotes
  hierbas: ["hierbas.png", [0, 135, 330, 248], true], //  verduras de hoja y hierbas frescas (sin la vendedora ni carteles)
  // Solo para los videos:
  techo: ["techo.webp", null, false],
  ajos: ["ajos.png", null, false],
};

const recorte = (c) => (c ? `crop=${c[2]}:${c[3]}:${c[0]}:${c[1]}` : null);
const limpiar = "hqdn3d=2:1.5:3:2";

function ffmpeg(args) {
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { stdio: "inherit" });
}

for (const [nombre, [archivo, c, web]] of Object.entries(FOTOS)) {
  const entrada = join(origen, archivo);

  if (web) {
    // Foto para la página: hasta 1600 px de ancho, sin pasar de 3 veces su tamaño original.
    const vf = [recorte(c), limpiar, "scale=w='min(1600,iw*3)':h=-2:flags=lanczos", "unsharp=5:5:0.8:3:3:0.0"].filter(Boolean).join(",");
    ffmpeg(["-i", entrada, "-vf", vf, "-frames:v", "1", "-c:v", "libwebp", "-quality", "86", "-compression_level", "6", join(salida, `${nombre}.webp`)]);
  }

  // Máster 16:9 para video: foto entera encima de su propio fondo desenfocado.
  const frente = [recorte(c), limpiar, "scale=2560:1440:force_original_aspect_ratio=decrease:flags=lanczos", "unsharp=5:5:0.8:3:3:0.0"].filter(Boolean).join(",");
  const grafo =
    `[0:v]split[a][b];` +
    `[a]${recorte(c) ? recorte(c) + "," : ""}scale=2560:1440:force_original_aspect_ratio=increase,crop=2560:1440,gblur=sigma=45,eq=brightness=0.03:saturation=1.05[fondo];` +
    `[b]${frente}[frente];` +
    `[fondo][frente]overlay=(W-w)/2:(H-h)/2`;
  ffmpeg(["-i", entrada, "-filter_complex", grafo, "-frames:v", "1", join(maestros, `${nombre}.png`)]);
  console.log(nombre, "ok");
}
