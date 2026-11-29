/**
 * Hace los dos videos de la página con ffmpeg a partir de fotos reales:
 *   apps/web/public/video/proposito.mp4  (sección "Nuestro propósito", con sonido apagado)
 *   apps/web/public/video/fondo.mp4      (fondo del inicio, en bucle)
 *   apps/web/public/video/fondo.jpg      (imagen fija mientras carga el video / con "menos movimiento")
 *
 * Los textos del video "Nuestro propósito" NO se queman en la imagen: la página los pone encima,
 * sincronizados con el tiempo (ver apps/web/src/lib/contenido.ts → PROPOSITO). Así se leen nítidos,
 * con las letras de la marca, y también los leen los lectores de pantalla.
 *
 * Para cambiar las fotos por fotos propias (por ejemplo de tu mamá en el Mercado Grau): pon tus archivos
 * en scripts/video/.cache/ con los mismos nombres (frutas.jpg, verduras.jpg…) y vuelve a correr:
 *   node scripts/video/hacer-videos.mjs
 *
 * Requiere ffmpeg instalado.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const cache = join(aqui, ".cache");
const salida = join(aqui, "../../apps/web/public/video");
mkdirSync(cache, { recursive: true });
mkdirSync(salida, { recursive: true });

// Fotos de Pexels (uso libre). Si ya existe el archivo en .cache, se usa ese.
const FOTOS = {
  frutas: 35244807,
  verduras: 33554298,
  papas: 27567600,
  huevos: 11750605,
  abarrotes: 1393382,
  carnes: 18882519,
  pollo: 13524831,
  hierbas: 6102658,
};

async function asegurar(nombre, id) {
  const f = join(cache, `${nombre}.jpg`);
  if (existsSync(f)) return f;
  const r = await fetch(`https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1800`);
  if (!r.ok) throw new Error(`${nombre}: ${r.status}`);
  writeFileSync(f, Buffer.from(await r.arrayBuffer()));
  return f;
}

/**
 * Montaje con "Ken Burns" (un acercamiento lento) y fundidos entre fotos.
 * `orden` son los nombres; `cierraEnBucle` agrega la primera foto al final para que el video enlace consigo mismo.
 */
function montaje({ orden, archivos, ancho, alto, fps, porFoto, fundido, crf, destino, cierraEnBucle }) {
  const lista = cierraEnBucle ? [...orden, orden[0]] : orden;
  const frames = Math.round(porFoto * fps);
  const entradas = lista.flatMap((n) => ["-loop", "1", "-t", String(porFoto + 1), "-i", archivos[n]]);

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

const archivos = {};
for (const [n, id] of Object.entries(FOTOS)) archivos[n] = await asegurar(n, id);

// 1) Nuestro propósito: ocho fotos, una frase por foto (los tiempos están en PROPOSITO).
const ordenProposito = ["frutas", "verduras", "papas", "huevos", "abarrotes", "carnes", "pollo", "hierbas"];
const t1 = montaje({
  orden: ordenProposito,
  archivos,
  ancho: 1280,
  alto: 720,
  fps: 25,
  porFoto: 4.2,
  fundido: 1,
  crf: 27,
  destino: join(salida, "proposito.mp4"),
  cierraEnBucle: false,
});
console.log("proposito.mp4", t1.toFixed(1), "s (cada foto entra cada", (4.2 - 1).toFixed(1), "s)");

// 2) Fondo del inicio: más pequeño y más lento, en bucle sin corte.
// Sin carnes ni pollo: detrás del título, lo crudo se ve poco apetitoso.
const ordenFondo = ["frutas", "verduras", "papas", "huevos", "hierbas", "abarrotes"];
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

// 3) Imagen fija del fondo (primer cuadro).
execFileSync(
  "ffmpeg",
  ["-y", "-loglevel", "error", "-i", join(salida, "fondo.mp4"), "-frames:v", "1", "-q:v", "5", join(salida, "fondo.jpg")],
  { stdio: "inherit" },
);
console.log("listo");
