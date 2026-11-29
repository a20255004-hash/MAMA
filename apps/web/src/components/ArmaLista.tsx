"use client";

import { useEffect, useState } from "react";
import { LISTA_GRUPOS } from "@/lib/contenido";
import { reproducir } from "@/lib/sonido";

/** Evento con el que esta lista le pasa al formulario lo que la persona fue tocando. */
export const EVENTO_LISTA = "illari:lista";

const CLAVE = "illari:mi-lista";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function leer(): string[] {
  try {
    const crudo = window.localStorage.getItem(CLAVE);
    const datos: unknown = crudo ? JSON.parse(crudo) : [];
    return Array.isArray(datos) ? datos.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/**
 * "Arma tu lista": la persona toca lo que suele comprar y se va escribiendo su papelito.
 * Con un toque, la lista pasa al formulario del pedido (queda escrita en "Tu mensaje").
 * Se recuerda en el navegador para que no se pierda si cierra la página.
 */
export function ArmaLista() {
  const [grupo, setGrupo] = useState(0);
  const [lista, setLista] = useState<string[]>([]);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    setLista(leer());
    setListo(true);
  }, []);

  useEffect(() => {
    if (!listo) return;
    try {
      window.localStorage.setItem(CLAVE, JSON.stringify(lista));
    } catch {
      /* sin almacenamiento, la lista dura lo que dure la visita */
    }
  }, [lista, listo]);

  function alternar(item: string) {
    setLista((l) => (l.includes(item) ? l.filter((x) => x !== item) : [...l, item]));
    reproducir("elige");
  }

  function pasarAlPedido() {
    window.dispatchEvent(new CustomEvent<string[]>(EVENTO_LISTA, { detail: lista }));
  }

  const actual = LISTA_GRUPOS[grupo];
  const items = actual?.items ?? [];

  return (
    <section id="lista" className="lista" data-guia="lista">
      <div className="lista__cabeza">
        <p className="etiqueta-seccion">Pruébalo ahora</p>
        <h2 className="titulo-2">Arma tu lista en un minuto.</h2>
        <p className="bajada">
          Toca lo que sueles comprar. Tu lista pasa al pedido y lo vemos juntos por WhatsApp: cantidades, qué casero
          prefieres y todo lo demás.
        </p>
      </div>

      <div className="lista__cuerpo">
        <div className="lista__escoger">
          <ul className="lista__grupos" aria-label="Tipo de producto">
            {LISTA_GRUPOS.map((g, k) => (
              <li key={g.nombre}>
                <button
                  type="button"
                  className="lista__grupo"
                  aria-pressed={k === grupo}
                  onClick={() => setGrupo(k)}
                >
                  {g.foto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={`${BASE}/fotos/${g.foto}.webp`} alt="" width={96} height={96} loading="lazy" decoding="async" />
                  ) : (
                    <b className="lista__inicial" aria-hidden="true">
                      {g.nombre.slice(0, 1)}
                    </b>
                  )}
                  <span>{g.nombre}</span>
                </button>
              </li>
            ))}
          </ul>

          <ul className="lista__chips" aria-label={`Productos: ${actual?.nombre ?? ""}`}>
            {items.map((item) => (
              <li key={item}>
                <button
                  type="button"
                  className="chip"
                  aria-pressed={lista.includes(item)}
                  onClick={() => alternar(item)}
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <aside className="lista__papel" aria-live="polite" aria-label="Mi lista">
          <p className="lista__titulo">Mi lista</p>
          {lista.length === 0 ? (
            <p className="lista__vacia">Todavía está en blanco. Empieza por lo que más usas en tu casa.</p>
          ) : (
            <ul className="lista__items">
              {lista.map((item) => (
                <li key={item}>
                  <span>{item}</span>
                  <button type="button" onClick={() => alternar(item)} aria-label={`Quitar ${item}`}>
                    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}

          <div className="lista__acciones">
            {lista.length > 0 ? (
              <a className="boton boton--accion" href="#pedir" onClick={pasarAlPedido}>
                Pasar mi lista al pedido
              </a>
            ) : (
              <span className="boton boton--accion" aria-disabled="true">
                Pasar mi lista al pedido
              </span>
            )}
            {lista.length > 0 && (
              <button type="button" className="lista__borrar" onClick={() => setLista([])}>
                Borrar todo
              </button>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
