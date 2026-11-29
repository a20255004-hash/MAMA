"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Logo, MARCA, Sol, enlaceWhatsApp } from "@illari/ui";
import { datosDeLaEmpresa } from "@/lib/empresa";
import { MANO } from "@/lib/contenido";
import { NAV } from "@/lib/textos";

/**
 * Pie de página: las vías para escribirnos, los enlaces legales y, abajo, el nombre gigante
 * con el sol saliendo detrás mientras llegas al final.
 */
export function Pie() {
  const ref = useRef<HTMLElement>(null);
  const quieto = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const sube = useTransform(scrollYProgress, [0, 1], ["70%", "0%"]);
  const gira = useTransform(scrollYProgress, [0, 1], [-60, 40]);
  const datos = datosDeLaEmpresa();

  return (
    <footer ref={ref} className="pie">
      <div className="pie__arriba">
        <div className="pie__marca">
          <p className="pie__frase">
            {MARCA.nombre} significa amanecer en quechua. Así queremos que empiece tu día: con tu mercado ya hecho.
          </p>
          <p className="pie__firma">{MANO.cierre}</p>
        </div>

        <nav className="pie__columna" aria-label="Illari">
          <h2>Illari</h2>
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href}>{n.texto}</a>
              </li>
            ))}
          </ul>
        </nav>

        <nav className="pie__columna" aria-label="Comprar">
          <h2>Comprar</h2>
          <ul>
            <li>
              <a href="#pedir">Hacer mi pedido</a>
            </li>
            <li>
              <a href="app/">Mi cuenta (app)</a>
            </li>
            <li>
              <a href={enlaceWhatsApp("Hola, quiero hacer una consulta.")} target="_blank" rel="noopener noreferrer">
                WhatsApp 916 973 788
              </a>
            </li>
          </ul>
        </nav>

        <nav className="pie__columna" aria-label="Información legal">
          <h2>Legal</h2>
          <ul>
            <li>
              <a href="reclamaciones/">Libro de Reclamaciones</a>
            </li>
            <li>
              <a href="privacidad/">Privacidad y cookies</a>
            </li>
          </ul>
          {datos.length > 0 && (
            <dl className="pie__datos">
              {datos.map((d) => (
                <div key={d.etiqueta}>
                  <dt>{d.etiqueta}</dt>
                  <dd>{d.valor}</dd>
                </div>
              ))}
            </dl>
          )}
        </nav>
      </div>

      <div className="pie__gigante" aria-hidden="true">
        <motion.span className="pie__sol" style={quieto ? undefined : { y: sube, rotate: gira }}>
          <Sol />
        </motion.span>
        <Logo className="pie__logo" />
      </div>

      <p className="pie__fila">
        <span>
          {MARCA.mercado}, {MARCA.ciudad}, Perú
        </span>
        <span>© {new Date().getFullYear()} {MARCA.nombre}</span>
      </p>
    </footer>
  );
}
