/**
 * Hace los dos videos de la página con ffmpeg a partir de las fotos reales del Mercado Grau
 * (scripts/video/originales):
 *   apps/web/public/video/proposito.mp4  (sección "Nuestro propósito", sin sonido)
 *   apps/web/public/video/fondo.mp4      (fondo del inicio, en bucle)
 *   apps/web/public/video/fondo.jpg      (imagen fija mientras carga el video / con "menos movimiento")
 *   apps/web/public/video/proposito.jpg  (portada del video)
 *
 * Los textos del video "Nuestro propósito" NO se queman en la imagen: la página los pone encima,
 * sincronizados con el tiempo (ver apps/web/src/lib/contenido.ts → PROPOSITO). Así se leen nítidos,
 * con las letras de la marca, y también los leen los lectores de pantalla.
 *
 * Para cambiar fotos: reemplaza los archivos de scripts/video/originales (o cambia ORDEN abajo) y corre:
 *   node scripts/video/hacer-videos.mjs
 * Requiere ffmpeg instalado.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync } from "node:fs";
import { dirname, join, parse } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const originales = join(aqui, "originales");
const salida = join(aqui, "../../apps/web/public/video");
mkdirSync(salida, { recursive: true });

// nombre (sin extensión) -> ruta del archivo original
const archivos = Object.fromEntries(readdirSync(originales).map((f) => [parse(f).name, join(originales, f)]));
// Estas dos se usan ya recortadas (sin el cartel con teléfono del puesto): salen de preparar-fotos.mjs.
archivos.papas = join(salida, "../fotos/papas.webp");
archivos.pollo = join(salida, "../fotos/pollo.webp");

/**
 * Montaje con "Ken Burns" (un acercamiento lento) y fundidos entre fotos.
 * `orden` son los nombres; `cierraEnBucle` agrega la primera foto al final para que el video enlace consigo mismo.
 */
function montaje({ orden, archivos, ancho, alto, fps, porFoto, fundido, crf, destino, cierraEnBucle }) {
  const lista = cierraEnBucle ? [...orden, orden[0]] : orden;
  const frames = Math.round(porFoto * fps);
  const entradas = lista.flatMap((n) => ["-i", archivos[n]]); // una sola imagen: zoompan genera todos los cuadros

  const partes = lista.map((_, i) => {
    const acerca = i % 2 === 0;
    const z = acerca ? `min(1.0+0.0007*on,1.14)` : `max(1.14-0.0007*on,1.0)`;
    // Se agranda 3 veces antes del zoompan: así el movimiento sale suave y sin temblor.
    return (
      `[${i}:v]scale=${ancho * 3}:${alto * 3}:force_original_aspect_ratio=increase,crop=${ancho * 3}:${alto * 3},` +
      `zoompan=z='${z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${ancho}x${alto}:fps=${fps},` +
      `setsar=1,format=yuv420p[v${i}]`
    );
  });

  let ultimo = "v0";
  const cadena = [];
  for (let i = 1; i < lista.length; i++) {
    const inicio = (porFoto - fundido) * i;
    const etiqueta = i === lista.length - 1 ? "salida" : `x${i}`;
    cadena.push(`[${ultimo}][v${i}]xfade=transition=fade:duration=${fundido}:offset=${inicio.toFixed(3)}[${etiqueta}]`);
    ultimo = etiqueta;
  }

  const total = cierraEnBucle
    ? (porFoto - fundido) * orden.length + fundido // se corta cuando la primera foto (repetida) ya terminó de entrar
    : (porFoto - fundido) * (lista.length - 1) + porFoto;

  execFileSync(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      ...entradas,
      "-filter_complex",
      [...partes, ...cadena].join(";"),
      "-map",
      `[${ultimo}]`,
      "-t",
      total.toFixed(3),
      "-r",
      String(fps),
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      String(crf),
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      "-an",
      destino,
    ],
    { stdio: "inherit" },
  );
  return total;
}

// 1) Nuestro propósito: ocho fotos, una frase por foto (los tiempos están en PROPOSITO).
const ordenProposito = ["grau", "techo", "pasillo", "ajos", "papas", "pollo", "pescados", "bolsa"];
const t1 = montaje({
  orden: ordenProposito,
  archivos,
  ancho: 960,
  alto: 540,
  fps: 25,
  porFoto: 4.2,
  fundido: 1,
  crf: 27,
  destino: join(salida, "proposito.mp4"),
  cierraEnBucle: false,
});
console.log("proposito.mp4", t1.toFixed(1), "s (cada foto entra cada", (4.2 - 1).toFixed(1), "s)");

// 2) Fondo del inicio: más lento y suave, en bucle sin corte. Solo fotos sin carteles con precio.
const ordenFondo = ["frutas", "pasillo", "papas", "ajos", "techo", "grau"];
const t2 = montaje({
  orden: ordenFondo,
  archivos,
  ancho: 960,
  alto: 540,
  fps: 24,
  porFoto: 4,
  fundido: 1.2,
  crf: 31,
  destino: join(salida, "fondo.mp4"),
  cierraEnBucle: true,
});
console.log("fondo.mp4", t2.toFixed(1), "s");

// 3) Imágenes fijas (primer cuadro del fondo y un cuadro del propósito).
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(salida, "fondo.mp4"), "-frames:v", "1", "-q:v", "5", join(salida, "fondo.jpg")], { stdio: "inherit" });
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "1.2", "-i", join(salida, "proposito.mp4"), "-frames:v", "1", "-q:v", "5", join(salida, "proposito.jpg")], { stdio: "inherit" });
console.log("listo");
