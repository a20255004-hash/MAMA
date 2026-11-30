"use client";

import { motion, transform, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { Escribiendo } from "./Escribiendo";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** El texto, con las frases que van resaltadas como con marcador. */
const SEGMENTOS: { t: string; marca?: boolean }[] = [
  {
    t: "Levantarte de madrugada, caminar entre puestos, comparar, regatear y volver cargando las bolsas. Y recién ahí empieza tu día. Si trabajas, estudias o tienes hijos, ",
  },
  { t: "esas horas valen oro.", marca: true },
  { t: " " },
  { t: "Déjanos esa parte a nosotras.", marca: true },
];

const TEXTO = SEGMENTOS.map((s) => s.t).join("");
const PALABRAS = SEGMENTOS.flatMap((s) => s.t.split(" ").filter(Boolean).map((p) => ({ p, marca: !!s.marca })));

/** Las tres fotos cuentan el recorrido y aparecen a la par del texto: la entrada, el pasillo y la bolsa. */
const FOTOS = [
  { archivo: "grau", leyenda: "De madrugada, al Grau", alt: "Entrada del Centro Comercial Grau en Tacna", clase: "pola--uno", giro: -4, rango: [0.03, 0.17] },
  { archivo: "verduras", leyenda: "Entre puestos", alt: "Pasillo del Mercado Grau con costales de verduras", clase: "pola--dos", giro: 3, rango: [0.3, 0.44] },
  { archivo: "bolsa", leyenda: "Y con las bolsas", alt: "Una compradora con su bolsa de rafia a cuadros", clase: "pola--tres", giro: -2, rango: [0.55, 0.69] },
] as const;

/**
 * Ojo: los rangos que no terminan en 1 se calculan con una función (como en la portada). Si se pasan como
 * arreglos a useTransform, Motion los manda al scroll nativo y los valores vuelven al inicio al final del recorrido.
 */
const rampa = (p: MotionValue<number>, desde: number, hasta: number, de: number, a: number) =>
  transform(p.get(), [desde, hasta], [de, a]);

function Palabra({ palabra, marca, progreso, desde, hasta }: { palabra: string; marca: boolean; progreso: MotionValue<number>; desde: number; hasta: number }) {
  const opacidad = useTransform(() => rampa(progreso, desde, hasta, 0.2, 1));
  return (
    <motion.span className={marca ? "marca" : undefined} style={{ opacity: opacidad }}>
      {palabra}{" "}
    </motion.span>
  );
}

function Pola({
  progreso,
  quieto,
  f,
}: {
  progreso: MotionValue<number>;
  quieto: boolean;
  f: (typeof FOTOS)[number];
}) {
  const [a, b] = f.rango;
  const opacity = useTransform(() => rampa(progreso, a, b, 0, 1));
  const y = useTransform(() => rampa(progreso, a, b, 56, 0));
  const scale = useTransform(() => rampa(progreso, a, b, 0.92, 1));
  return (
    <motion.figure className={`pola ${f.clase}`} style={quieto ? { rotate: f.giro } : { opacity, y, scale, rotate: f.giro }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${BASE}/fotos/${f.archivo}.webp`} alt={f.alt} width={800} height={600} loading="lazy" decoding="async" />
      <figcaption>{f.leyenda}</figcaption>
    </motion.figure>
  );
}

/**
 * Manifiesto: el título se escribe solo y el párrafo se "enciende" palabra por palabra al hacer scroll,
 * con las frases clave resaltadas. A la par van apareciendo fotos reales del recorrido (la entrada del Grau,
 * el pasillo, la bolsa), para que se vea lo que se cuenta.
 */
export function Manifiesto() {
  const ref = useRef<HTMLElement>(null);
  const quieto = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const n = PALABRAS.length;

  const opacidadBolsa = useTransform(() => rampa(scrollYProgress, 0.74, 0.88, 0, 1));
  const giroBolsa = useTransform(() => rampa(scrollYProgress, 0.74, 0.88, -14, 9));

  return (
    <section ref={ref} className="manifiesto manifiesto--vivo">
      <div className="manifiesto__marco">
        <div className="manifiesto__texto">
          <h2 className="titulo-2" data-sin-dividir>
            <Escribiendo texto="Sabemos lo que es correr todo el día." velocidad={38} />
          </h2>
          <p className="bajada manifiesto__palabras" aria-label={TEXTO}>
            <span aria-hidden="true">
              {PALABRAS.map(({ p, marca }, i) =>
                quieto ? (
                  <span key={i} className={marca ? "marca" : undefined}>
                    {p}{" "}
                  </span>
                ) : (
                  <Palabra key={i} palabra={p} marca={marca} progreso={scrollYProgress} desde={i / n} hasta={Math.min(1, (i + 2.2) / (n + 2.2))} />
                ),
              )}
            </span>
          </p>
        </div>

        <div className="manifiesto__fotos">
          {FOTOS.map((f) => (
            <Pola key={f.archivo} f={f} progreso={scrollYProgress} quieto={quieto} />
          ))}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <motion.img
            className="manifiesto__bolsa"
            src={`${BASE}/fotos/bolsa-cuadros.webp`}
            alt="La bolsa de rafia a cuadros azules"
            width={900}
            height={900}
            loading="lazy"
            decoding="async"
            style={quieto ? { rotate: 9 } : { opacity: opacidadBolsa, rotate: giroBolsa }}
          />
        </div>
      </div>
    </section>
  );
}
