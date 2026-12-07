"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { EVENTO_BIENVENIDA_CERRADA, bienvenidaAbierta } from "./Escribiendo";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type ConexionLenta = { saveData?: boolean; effectiveType?: string };

/**
 * Video de fondo del inicio: sin sonido, en bucle y sin controles. Solo corre mientras se ve
 * (así no gasta batería). Con "menos movimiento", con ahorro de datos o conexión muy lenta se
 * queda la imagen fija: la página se ve completa igual.
 *
 * Es un video chiquito (640×360, ya desenfocado desde el archivo) porque se ve como una luz suave
 * al 24 % de opacidad: más resolución solo gastaría internet y batería. No se descarga hasta que se
 * cierra la bienvenida, para no competir con lo que sí se necesita al entrar.
 */
export function FondoVideo({ className }: { className?: string }) {
  const quieto = useReducedMotion() ?? false;
  const ref = useRef<HTMLVideoElement>(null);
  const [soloImagen, setSoloImagen] = useState(false);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    const c = (navigator as Navigator & { connection?: ConexionLenta }).connection;
    if (c?.saveData || c?.effectiveType === "slow-2g" || c?.effectiveType === "2g") setSoloImagen(true);
    if (!bienvenidaAbierta()) {
      setListo(true);
      return;
    }
    const alCerrar = () => setListo(true);
    window.addEventListener(EVENTO_BIENVENIDA_CERRADA, alCerrar, { once: true });
    return () => window.removeEventListener(EVENTO_BIENVENIDA_CERRADA, alCerrar);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || quieto || soloImagen || !listo) return;
    const o = new IntersectionObserver(([x]) => {
      if (x?.isIntersecting) void v.play().catch(() => undefined);
      else v.pause();
    });
    o.observe(v);
    return () => o.disconnect();
  }, [quieto, soloImagen, listo]);

  const poster = `${BASE}/video/fondo-suave.jpg`;

  // Con "menos movimiento", con ahorro de datos y mientras la bienvenida está abierta se ve la imagen fija
  // (la misma que el primer cuadro del video).
  if (quieto || soloImagen || !listo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={className} src={poster} alt="" aria-hidden="true" decoding="async" />;
  }

  return (
    <video
      ref={ref}
      className={className}
      src={`${BASE}/video/fondo-suave.mp4`}
      poster={poster}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
      disableRemotePlayback
    />
  );
}
