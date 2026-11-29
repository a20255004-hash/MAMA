"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { PREGUNTAS } from "@/lib/textos";
import { reproducir } from "@/lib/sonido";

/** Preguntas frecuentes: respuestas cortas y sinceras. Cada una se abre con una animación suave. */
export function Preguntas() {
  const [abierta, setAbierta] = useState<number | null>(0);
  const quieto = useReducedMotion() ?? false;

  return (
    <section id="preguntas" className="preguntas" data-guia="preguntas">
      <div className="preguntas__cabeza">
        <p className="etiqueta-seccion">Preguntas frecuentes</p>
        <h2 className="titulo-2">Lo que nos preguntan antes de empezar.</h2>
        <p className="bajada">¿Te quedó otra duda? Escríbenos y te respondemos con calma.</p>
      </div>
      <ul className="preguntas__lista">
        {PREGUNTAS.map((p, i) => {
          const esta = abierta === i;
          return (
            <li key={p.pregunta} data-abierta={esta || undefined}>
              <h3>
                <button
                  type="button"
                  aria-expanded={esta}
                  aria-controls={`resp-${i}`}
                  id={`preg-${i}`}
                  onClick={() => {
                    setAbierta(esta ? null : i);
                    reproducir("elige");
                  }}
                >
                  <span>{p.pregunta}</span>
                  <i aria-hidden="true" />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {esta && (
                  <motion.div
                    id={`resp-${i}`}
                    role="region"
                    aria-labelledby={`preg-${i}`}
                    initial={quieto ? false : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={quieto ? undefined : { height: 0, opacity: 0 }}
                    transition={{ duration: quieto ? 0 : 0.3, ease: [0.16, 1, 0.3, 1] }}
                    style={{ overflow: "hidden" }}
                  >
                    <p>{p.respuesta}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
