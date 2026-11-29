"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";

const SEMANAS = 52;
const TARDE = 4; // una tarde libre = 4 horas
const MAX_ANUAL = 7 * 4 * SEMANAS; // tope de los controles, para que la curva siempre se compare con lo máximo
const MESES = ["E", "F", "M", "A", "M", "J", "J", "A", "S", "O", "N", "D"];

// Área del gráfico dentro del viewBox 0 0 600 300
const X0 = 44;
const X1 = 580;
const Y0 = 260;
const Y1 = 24;

const formato = (n: number) => new Intl.NumberFormat("es-PE", { maximumFractionDigits: 1 }).format(n);

/**
 * "Tu tiempo": la persona pone cuántas veces va al mercado y cuánto le toma, y ve cuántas horas del año
 * son. Es solo una cuenta con sus propios números (no se promete nada que no sea cierto).
 */
export function TuTiempo() {
  const quieto = useReducedMotion() ?? false;
  const id = useId();
  const [veces, setVeces] = useState(2);
  const [horas, setHoras] = useState(2);

  const anual = veces * horas * SEMANAS;
  const tardes = anual / TARDE;

  // Horas acumuladas mes a mes (la línea sube parejo, porque el hábito es parejo).
  const puntos = Array.from({ length: 13 }, (_, m) => {
    const x = X0 + ((X1 - X0) * m) / 12;
    const y = Y0 - ((Y0 - Y1) * ((anual * m) / 12)) / MAX_ANUAL;
    return [x, y] as const;
  });
  const linea = puntos.map(([x, y], k) => `${k === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${linea} L${X1} ${Y0} L${X0} ${Y0} Z`;
  const [fx, fy] = puntos[12] ?? [X1, Y0];
  const movimiento = quieto ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <section id="tiempo" className="tiempo" data-guia="tiempo">
      <div className="tiempo__texto">
        <p className="etiqueta-seccion">Tu tiempo</p>
        <h2 className="titulo-2">¿Cuántas horas del año se van en el mercado?</h2>
        <p className="bajada">Haz la cuenta con tus propios números. Mueve las barras.</p>

        <div className="tiempo__campo">
          <label htmlFor={`${id}-veces`}>
            Vas al mercado <strong>{veces}</strong> {veces === 1 ? "vez" : "veces"} por semana
          </label>
          <input
            id={`${id}-veces`}
            type="range"
            min={1}
            max={7}
            step={1}
            value={veces}
            onChange={(e) => setVeces(Number(e.target.value))}
          />
        </div>

        <div className="tiempo__campo">
          <label htmlFor={`${id}-horas`}>
            Cada vez te toma <strong>{formato(horas)}</strong> {horas === 1 ? "hora" : "horas"}, entre ir, esperar y volver
          </label>
          <input
            id={`${id}-horas`}
            type="range"
            min={0.5}
            max={4}
            step={0.5}
            value={horas}
            onChange={(e) => setHoras(Number(e.target.value))}
          />
        </div>

        <p className="tiempo__cierre">
          Esa es la parte que Illari puede devolverte: tú pides, nosotras vamos.
        </p>
        <a className="boton boton--accion boton--grande" href="#pedir">
          Quiero recuperarlas
        </a>
      </div>

      <figure className="tiempo__grafico" data-revela>
        <figcaption className="tiempo__resultado" aria-live="polite">
          <span className="tiempo__numero">{formato(anual)}</span>
          <span className="tiempo__unidad">horas al año</span>
          <span className="tiempo__nota">
            son {formato(Math.round(tardes * 10) / 10)} {Math.round(tardes * 10) / 10 === 1 ? "tarde entera" : "tardes enteras"} de {TARDE} horas
            para ti
          </span>
        </figcaption>

        <svg
          viewBox="0 0 600 300"
          role="img"
          aria-label={`Gráfico: ${formato(anual)} horas acumuladas en un año yendo ${veces} ${veces === 1 ? "vez" : "veces"} por semana`}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={X0} x2={X1} y1={Y0 - (Y0 - Y1) * f} y2={Y0 - (Y0 - Y1) * f} className="tiempo__guia" />
              <text x={X0 - 8} y={Y0 - (Y0 - Y1) * f + 4} textAnchor="end" className="tiempo__eje">
                {Math.round(MAX_ANUAL * f)}
              </text>
            </g>
          ))}
          {MESES.map((m, k) => (
            <text key={k} x={X0 + ((X1 - X0) * (k + 0.5)) / 12} y={Y0 + 22} textAnchor="middle" className="tiempo__eje">
              {m}
            </text>
          ))}

          <motion.path d={area} className="tiempo__area" initial={false} animate={{ d: area }} transition={movimiento} />
          <motion.path d={linea} className="tiempo__linea" initial={false} animate={{ d: linea }} transition={movimiento} />
          <motion.g initial={false} animate={{ x: fx, y: fy }} transition={movimiento}>
            <circle r="15" className="tiempo__sol" />
            {Array.from({ length: 8 }, (_, k) => (
              <line
                key={k}
                x1="0"
                y1="-22"
                x2="0"
                y2="-29"
                transform={`rotate(${k * 45})`}
                className="tiempo__rayo"
              />
            ))}
          </motion.g>
        </svg>
        <p className="tiempo__pie">Horas acumuladas mes a mes. El eje llega hasta lo máximo que puedes marcar arriba.</p>
      </figure>
    </section>
  );
}
