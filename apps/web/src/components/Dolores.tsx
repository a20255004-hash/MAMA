"use client";

import { useEffect, useRef, useState } from "react";
import { DOLORES } from "@/lib/textos";

/**
 * "¿Te suena familiar?": las cosas que le pasan a quien necesita Illari, dichas como las diría esa persona.
 * El título queda fijo y la frase que pasa por el centro de la pantalla se enciende; las demás bajan de tono.
 */
export function Dolores() {
  const [activo, setActivo] = useState(0);
  const lista = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const items = lista.current?.querySelectorAll("li");
    if (!items) return;
    const o = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) setActivo(Number((e.target as HTMLElement).dataset.i ?? 0));
        }
      },
      { rootMargin: "-42% 0px -42% 0px" },
    );
    items.forEach((li) => o.observe(li));
    return () => o.disconnect();
  }, []);

  return (
    <section id="dolores" className="dolores" data-guia="dolores">
      <div className="dolores__titulo">
        <p className="etiqueta-seccion">Te comprendemos</p>
        <h2 className="titulo-2" data-sin-dividir>
          ¿Te suena familiar?
        </h2>
        <p className="dolores__cuenta" aria-hidden="true">
          <span>{String(activo + 1).padStart(2, "0")}</span> / {String(DOLORES.length).padStart(2, "0")}
        </p>
      </div>

      <ol ref={lista} className="dolores__lista">
        {DOLORES.map((d, i) => (
          <li key={d.titulo} data-i={i} data-activo={i === activo || undefined}>
            <h3>{d.titulo}</h3>
            <p>{d.texto}</p>
          </li>
        ))}
        <li className="dolores__cierre" data-i={DOLORES.length - 1}>
          <p>
            Para eso estamos. Hacemos ese camino por ti, con el cuidado de quien compra para su propia casa.
          </p>
          <a className="boton boton--accion boton--grande" href="#pedir">
            Quiero que me ayuden
          </a>
        </li>
      </ol>
    </section>
  );
}
