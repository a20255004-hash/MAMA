"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { CINTA, CRITERIOS, MANO } from "@/lib/contenido";
import { Illa } from "@illari/ui";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Foto real de cada criterio, en el mismo orden que CRITERIOS. */
const FOTO_CRITERIO = [
  { archivo: "huevos", alt: "Huevos de gallina y de codorniz, escogidos uno por uno" },
  { archivo: "pescados", alt: "Pescados frescos apilados en un puesto del Mercado Grau" },
  { archivo: "frutas", alt: "Frutas en su punto en un puesto del Mercado Grau" },
];

/** Quién compra: el criterio de una mamá, con Illa, fotos reales y la cinta de lo que se consigue en el mercado. */
export function Quien() {
  const ref = useRef<HTMLElement>(null);
  const quieto = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", "-35%"]);

  return (
    <section ref={ref} id="quien" className="quien" data-guia="quien">
      <div className="quien__ventana" aria-hidden="true">
        <motion.p className="quien__cinta" style={quieto ? undefined : { x }}>
          {[...CINTA, ...CINTA].map((palabra, i) => (
            <span key={i}>{palabra}</span>
          ))}
        </motion.p>
      </div>

      <div className="quien__cuerpo">
        <h2 className="quien__titulo">Compramos como para nuestra mesa.</h2>

        <div className="quien__retrato">
          <Illa gesto="canasta" titulo="Illa con su canasta llena de la compra del día" />
          <p className="mano-etiqueta">{MANO.quien}</p>
        </div>

        <div className="quien__texto">
          <p className="quien__bajada">
            Ya lo contamos: tu compra la hace <mark className="resalte">una mamá con años de mercado</mark> encima. Esto es lo que mira cuando escoge.
          </p>
          <ul className="quien__lista">
            {CRITERIOS.map((c, i) => (
              <li key={c.titulo}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="quien__miniatura"
                  src={`${BASE}/fotos/${FOTO_CRITERIO[i]?.archivo}.webp`}
                  alt={FOTO_CRITERIO[i]?.alt ?? ""}
                  width={400}
                  height={400}
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <h3>{c.titulo}</h3>
                  <p>{c.texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
