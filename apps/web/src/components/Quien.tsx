"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { CINTA, CRITERIOS, MANO } from "@/lib/contenido";
import { Illa } from "@illari/ui";

/** Quién compra: el criterio de una mamá, con Illa y la cinta de lo que se consigue en el mercado. */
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
            Ya lo contamos: tu compra la hace una mamá con años de mercado encima. Esto es lo que mira cuando escoge.
          </p>
          <ul className="quien__lista">
            {CRITERIOS.map((c) => (
              <li key={c.titulo}>
                <h3>{c.titulo}</h3>
                <p>{c.texto}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
