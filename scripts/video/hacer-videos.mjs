/**
 * Hace los videos de la página con ffmpeg a partir de los máster 16:9 de las fotos reales del Mercado Grau
 * (los genera scripts/video/preparar-fotos.mjs en scripts/video/.cache/hd, ya recortados sin precios ni teléfonos):
 *   apps/web/public/video/proposito.mp4  (sección "Nuestro propósito", 1920×1080, sin sonido)
 *   apps/web/public/video/fondo.mp4      (fondo del inicio en bucle, 2K: 2560×1440)
 *   apps/web/public/video/fondo-sd.mp4   (el mismo fondo en 1280×720 para celulares y conexiones lentas)
 *   apps/web/public/video/fondo-suave.mp4 (640×360 ya desenfocado: el que carga la web; 350 KB)
 *   apps/web/public/video/fondo-suave.jpg (su primer cuadro: imagen fija mientras carga / con "menos movimiento")
 *   apps/web/public/video/fondo.jpg      (primer cuadro del fondo 2K, calidad alta; ya no lo usa la web)
 *   apps/web/public/video/proposito.jpg  (portada del video)
 *
 * Los textos del video "Nuestro propósito" NO se queman en la imagen: la página los pone encima,
 * sincronizados con el tiempo (ver apps/web/src/lib/contenido.ts → PROPOSITO). Así se leen nítidos,
 * con las letras de la marca, y también los leen los lectores de pantalla.
 *
 * Para cambiar fotos: corre primero  node scripts/video/preparar-fotos.mjs  y luego  node scripts/video/hacer-videos.mjs
 * Requiere ffmpeg instalado.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const maestros = join(aqui, ".cache/hd");
const salida = join(aqui, "../../apps/web/public/video");
mkdirSync(salida, { recursive: true });

const maestro = (n) => join(maestros, `${n}.png`);

/**
 * Montaje con "Ken Burns" (un acercamiento lento) y fundidos entre fotos.
 * `cierraEnBucle` agrega la primera foto al final para que el video enlace consigo mismo.
 */
function montaje({ orden, ancho, alto, fps, porFoto, fundido, crf, destino, cierraEnBucle }) {
  const lista = cierraEnBucle ? [...orden, orden[0]] : orden;
  const frames = Math.round(porFoto * fps);
  const entradas = lista.flatMap((n) => ["-i", maestro(n)]); // una sola imagen por foto: zoompan genera todos los cuadros

  const partes = lista.map((_, i) => {
    const acerca = i % 2 === 0;
    const z = acerca ? `min(1.0+0.0006*on,1.12)` : `max(1.12-0.0006*on,1.0)`;
    // Se agranda 2 veces antes del zoompan: así el movimiento sale suave y sin temblor.
    return (
      `[${i}:v]scale=${ancho * 2}:${alto * 2}:flags=lanczos,` +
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
const t1 = montaje({
  orden: ["grau", "techo", "verduras", "ajos", "papas", "pollo", "pescados", "bolsa"],
  ancho: 1920,
  alto: 1080,
  fps: 25,
  porFoto: 4.2,
  fundido: 1,
  crf: 23,
  destino: join(salida, "proposito.mp4"),
  cierraEnBucle: false,
});
console.log("proposito.mp4", t1.toFixed(1), "s (cada foto entra cada", (4.2 - 1).toFixed(1), "s)");

// 2) Fondo del inicio: más lento y suave, en bucle sin corte. Solo fotos sin carteles con precio ni carne cruda.
const ordenFondo = ["frutas", "verduras", "huevos", "papas", "ajos", "techo", "abarrotes", "grau"];
const t2 = montaje({ orden: ordenFondo, ancho: 2560, alto: 1440, fps: 24, porFoto: 4, fundido: 1.2, crf: 26, destino: join(salida, "fondo.mp4"), cierraEnBucle: true });
console.log("fondo.mp4 (2K)", t2.toFixed(1), "s");
montaje({ orden: ordenFondo, ancho: 1280, alto: 720, fps: 24, porFoto: 4, fundido: 1.2, crf: 27, destino: join(salida, "fondo-sd.mp4"), cierraEnBucle: true });
console.log("fondo-sd.mp4 (720p)");

// 3) Imágenes fijas (primer cuadro del fondo y un cuadro del propósito), en calidad alta.
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(salida, "fondo.mp4"), "-frames:v", "1", "-vf", "scale=1920:-2:flags=lanczos", "-q:v", "2", join(salida, "fondo.jpg")], { stdio: "inherit" });
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-ss", "1.2", "-i", join(salida, "proposito.mp4"), "-frames:v", "1", "-q:v", "2", join(salida, "proposito.jpg")], { stdio: "inherit" });
// 4) Fondo "suave" para la web: 640×360, ya desenfocado y con color realzado. En la página se ve al 24 % de opacidad, así que
//    más resolución solo gastaría internet y batería; el desenfoque cocido aquí evita un filtro CSS que pesa mucho en cada cuadro.
execFileSync(
  "ffmpeg",
  [
    "-y", "-loglevel", "error", "-i", join(salida, "fondo-sd.mp4"),
    "-vf", "scale=640:360:flags=lanczos,gblur=sigma=4.7,eq=saturation=1.3:brightness=0.03,format=yuv420p",
    "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-r", "24", "-an", "-movflags", "+faststart",
    join(salida, "fondo-suave.mp4"),
  ],
  { stdio: "inherit" },
);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(salida, "fondo-suave.mp4"), "-frames:v", "1", "-q:v", "4", join(salida, "fondo-suave.jpg")], { stdio: "inherit" });
console.log("fondo-suave.mp4 y fondo-suave.jpg (los que usa la web)");
console.log("listo");
