"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { Fragment, useRef, type ReactNode } from "react";
import { SOMOS } from "@/lib/textos";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Frases que se resaltan como con marcador (deben aparecer tal cual en los párrafos de SOMOS). */
const RESALTA = ["ayudar a otras madres", "una madre con años de experiencia en el mercado", "amanecer en quechua"];

/** Foto de cada principio, en el mismo orden que SOMOS.principios. */
const FOTO_PRINCIPIO = [
  { archivo: "verduras", alt: "Costales de zanahoria, tomate y cebolla en un pasillo del Mercado Grau" },
  { archivo: "papas", alt: "Sacos y montones de papas en un puesto del Mercado Grau" },
  { archivo: "hierbas", alt: "Verduras de hoja y hierbas frescas en un puesto del Mercado Grau" },
];

function resalta(texto: string): ReactNode {
  const patron = new RegExp(`(${RESALTA.join("|")})`, "g");
  return texto.split(patron).map((trozo, i) =>
    RESALTA.includes(trozo) ? (
      <mark key={i} className="resalte">
        {trozo}
      </mark>
    ) : (
      <Fragment key={i}>{trozo}</Fragment>
    ),
  );
}

/** Sello que gira despacio: Illari significa amanecer en quechua. */
function Sello() {
  return (
    <div className="somos__sello" aria-hidden="true">
      <svg viewBox="0 0 120 120" className="somos__sello-giro">
        <defs>
          <path id="somos-sello-arco" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" />
        </defs>
        <text fontSize="11.500" fontWeight="700" letterSpacing="1.600" fill="currentColor">
          <textPath href="#somos-sello-arco">Illari significa amanecer en quechua • </textPath>
        </text>
      </svg>
      <svg viewBox="0 0 40 40" className="somos__sello-sol">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M20 6V1" stroke="#e07b00" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a} 20 20)`} />
        ))}
        <circle cx="20" cy="20" r="9" fill="#f5b700" />
      </svg>
    </div>
  );
}

/**
 * Quiénes somos: la historia corta con frases resaltadas, un collage de fotos reales del mercado con
 * forma de arco (como el amanecer), una frase grande que se desliza y tres principios con su foto.
 */
export function Somos() {
  const ref = useRef<HTMLElement>(null);
  const quieto = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x = useTransform(scrollYProgress, [0, 1], ["8%", "-22%"]);
  const yArco = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const yRedonda = useTransform(scrollYProgress, [0, 1], [-36, 36]);
  const yPola = useTransform(scrollYProgress, [0, 1], [30, -30]);

  return (
    <section ref={ref} id="somos" className="somos somos--vivo" data-guia="somos">
      <div className="somos__cuerpo">
        <div className="somos__columna">
          <p className="etiqueta-seccion">Quiénes somos</p>
          <h2 className="titulo-2">{SOMOS.titulo}</h2>
          <div className="somos__texto">
            {SOMOS.parrafos.map((p) => (
              <p key={p}>{resalta(p)}</p>
            ))}
          </div>
        </div>

        <div className="somos__collage">
          <motion.figure className="somos__arco" style={quieto ? undefined : { y: yArco }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${BASE}/fotos/bolsa.webp`}
              alt="Una compradora en el mercado con su bolsa de rafia a cuadros, frente a un puesto de pescado"
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Así se va al mercado: con la bolsa de siempre.</figcaption>
          </motion.figure>

          <motion.figure className="somos__pola pola" style={quieto ? { rotate: 5 } : { y: yPola, rotate: 5 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${BASE}/fotos/huevos.webp`}
              alt="Huevos de gallina y de codorniz en un puesto del Mercado Grau"
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Del puesto de siempre</figcaption>
          </motion.figure>

          <motion.div className="somos__redonda" style={quieto ? undefined : { y: yRedonda }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${BASE}/fotos/frutas.webp`}
              alt="Un puesto del Mercado Grau con uvas, mandarinas y otras frutas"
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
            />
          </motion.div>

          <Sello />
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
          <li key={p.titulo}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`${BASE}/fotos/${FOTO_PRINCIPIO[i]?.archivo}.webp`}
              alt={FOTO_PRINCIPIO[i]?.alt ?? ""}
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
            />
            <div className="somos__principio-texto">
              <h3>{p.titulo}</h3>
              <p>{p.texto}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
