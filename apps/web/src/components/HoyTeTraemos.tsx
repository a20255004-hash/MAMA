"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { CINTA, FOTOS_CINTA } from "@/lib/contenido";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const foto = (archivo: string) => `${BASE}/fotos/${archivo}.webp`;

/**
 * "Hoy te traemos…" con una palabra gigante que se escribe, se borra y cambia: frutas, verduras, papas…
 * Al lado, la foto real de lo que dice la palabra. Abajo, miniaturas para saltar a la que quieras.
 * Solo se mueve mientras está a la vista. Con "menos movimiento", muestra todas las fotos quietas.
 */
export function HoyTeTraemos() {
  const quieto = useReducedMotion() ?? false;
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [i, setI] = useState(0);
  const [n, setN] = useState(0);
  const [borrando, setBorrando] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(([x]) => setVisible(x?.isIntersecting ?? false), { threshold: 0.3 });
    o.observe(el);
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    if (quieto || !visible) return;
    const palabra = CINTA[i % CINTA.length] ?? "";
    let t: number;
    if (!borrando && n < palabra.length) t = window.setTimeout(() => setN(n + 1), 85);
    else if (!borrando) t = window.setTimeout(() => setBorrando(true), 1700);
    else if (n > 0) t = window.setTimeout(() => setN(n - 1), 42);
    else {
      t = window.setTimeout(() => {
        setBorrando(false);
        setI(i + 1);
      }, 220);
    }
    return () => window.clearTimeout(t);
  }, [quieto, visible, n, borrando, i]);

  const activa = i % CINTA.length;
  const palabra = CINTA[activa] ?? "";

  function ir(k: number) {
    setBorrando(false);
    setI(k);
    setN((CINTA[k] ?? "").length);
  }

  return (
    <section ref={ref} className="trae" aria-label="Lo que te traemos">
      <div className="trae__texto">
        <p className="trae__antes">Hoy te traemos</p>
        {quieto ? (
          <p className="trae__lista">{CINTA.join(", ").toLowerCase()}.</p>
        ) : (
          <p className="trae__palabra" aria-hidden="true">
            {palabra.slice(0, n)}
            <span className="trae__cursor" />
          </p>
        )}
        <p className="solo-lectores" aria-live="off">
          {CINTA.join(", ")}
        </p>

        {!quieto && (
          <ul className="trae__minis" aria-label="Elige qué ver">
            {FOTOS_CINTA.map((f, k) => (
              <li key={f.archivo}>
                <button
                  type="button"
                  className="trae__mini"
                  data-activa={k === activa || undefined}
                  aria-label={`Ver ${CINTA[k]}`}
                  aria-pressed={k === activa}
                  onClick={() => ir(k)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={foto(f.archivo)} alt="" width={96} height={96} loading="lazy" decoding="async" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <a className="boton boton--accion boton--grande" href="#pedir">
          Quiero mi compra
        </a>
      </div>

      {quieto ? (
        <ul className="trae__galeria">
          {FOTOS_CINTA.map((f, k) => (
            <li key={f.archivo}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={foto(f.archivo)} alt={f.alt} width={450} height={550} loading="lazy" decoding="async" />
              <span>{CINTA[k]}</span>
            </li>
          ))}
        </ul>
      ) : (
        <figure className="trae__foto" data-revela>
          <div className="trae__marco">
            {FOTOS_CINTA.map((f, k) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={f.archivo}
                src={foto(f.archivo)}
                alt={k === activa ? f.alt : ""}
                aria-hidden={k === activa ? undefined : true}
                width={450}
                height={550}
                loading={k === 0 ? "eager" : "lazy"}
                decoding="async"
                data-activa={k === activa || undefined}
              />
            ))}
          </div>
          <figcaption className="trae__nota" aria-hidden="true">
            {palabra.toLowerCase()}
          </figcaption>
        </figure>
      )}
    </section>
  );
}
