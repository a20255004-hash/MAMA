"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PROPOSITO } from "@/lib/contenido";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * "Nuestro propósito": un video corto (sin sonido) con fotos y la historia de Illari. Las frases no están
 * pegadas en la imagen: se escriben encima según el segundo del video, y también están como texto
 * para quien no pueda o no quiera ver el video. Arranca solo cuando se ve y se puede pausar.
 */
export function Proposito() {
  const quieto = useReducedMotion() ?? false;
  const seccion = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [activa, setActiva] = useState(0);
  const [sonando, setSonando] = useState(false);

  useEffect(() => {
    const v = video.current;
    if (!v || quieto) return;
    const o = new IntersectionObserver(
      ([x]) => {
        if (x?.isIntersecting && x.intersectionRatio > 0.45) void v.play().catch(() => undefined);
        else v.pause();
      },
      { threshold: [0, 0.45, 1] },
    );
    o.observe(v);
    return () => o.disconnect();
  }, [quieto]);

  function alAvanzar() {
    const t = video.current?.currentTime ?? 0;
    const k = PROPOSITO.findIndex((f) => t >= f.desde && t < f.hasta);
    setActiva(k);
  }

  function alternar() {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => undefined);
    else v.pause();
  }

  function ir(k: number) {
    const v = video.current;
    const f = PROPOSITO[k];
    if (!v || !f) return;
    v.currentTime = f.desde + 0.1;
    void v.play().catch(() => undefined);
  }

  const frase = PROPOSITO[activa];

  return (
    <section ref={seccion} id="proposito" className="proposito" data-guia="proposito">
      <div className="proposito__cabeza">
        <p className="etiqueta-seccion">Nuestro propósito</p>
        <h2 className="titulo-2">Que ninguna mamá tenga que escoger entre el tiempo y lo mejor.</h2>
        <p className="bajada">Lo que ya te contamos, ahora con imágenes del mercado donde empieza todo.</p>
      </div>

      <div className="proposito__escena" data-revela>
        <video
          ref={video}
          className="proposito__video"
          src={`${BASE}/video/proposito.mp4`}
          poster={`${BASE}/video/proposito.jpg`}
          muted
          loop
          playsInline
          preload="metadata"
          controls={quieto}
          aria-label="Video: la historia de Illari, contada con fotos del mercado"
          onTimeUpdate={alAvanzar}
          onPlay={() => setSonando(true)}
          onPause={() => setSonando(false)}
        />

        {!quieto && (
          <>
            {frase && (
              <p className="proposito__frase" aria-hidden="true" key={activa}>
                {frase.texto}
              </p>
            )}

            <button type="button" className="proposito__pausa" onClick={alternar} aria-label={sonando ? "Pausar el video" : "Reproducir el video"}>
              {sonando ? (
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path d="M8 5l11 7-11 7z" fill="currentColor" />
                </svg>
              )}
            </button>
          </>
        )}
      </div>

      {!quieto && (
        <ol className="proposito__puntos" aria-label="Ir a una parte del video">
          {PROPOSITO.map((f, k) => (
            <li key={f.texto}>
              <button type="button" aria-label={`Ir a: ${f.texto}`} aria-current={k === activa || undefined} onClick={() => ir(k)} />
            </li>
          ))}
        </ol>
      )}

      <details className="proposito__texto" open={quieto || undefined}>
        <summary>Leer lo que dice el video</summary>
        <p>{PROPOSITO.map((f) => f.texto).join(" ")}</p>
      </details>
    </section>
  );
}
