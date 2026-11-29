"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { SOMOS } from "@/lib/textos";

/** Quiénes somos: una historia corta y honesta, una frase grande que se desliza y tres principios. */
export function Somos() {
  const ref = useRef<HTMLElement>(null);
  const quieto = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["8%", "-22%"]);

  return (
    <section ref={ref} id="somos" className="somos" data-guia="somos">
      <div className="somos__cuerpo">
        <div className="somos__cabeza">
          <p className="etiqueta-seccion">Quiénes somos</p>
          <h2 className="titulo-2">{SOMOS.titulo}</h2>
        </div>
        <div className="somos__texto">
          {SOMOS.parrafos.map((p) => (
            <p key={p} data-revela>
              {p}
            </p>
          ))}
        </div>
      </div>

      <div className="somos__frase" aria-hidden="true">
        <motion.p style={quieto ? undefined : { x }}>
          {SOMOS.frase} <i /> {SOMOS.frase} <i /> {SOMOS.frase}
        </motion.p>
      </div>
      <p className="solo-lectores">{SOMOS.frase}</p>

      <ul className="somos__principios">
        {SOMOS.principios.map((p, i) => (
          <li key={p.titulo} data-revela style={{ ["--i" as string]: i }}>
            <h3>{p.titulo}</h3>
            <p>{p.texto}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
