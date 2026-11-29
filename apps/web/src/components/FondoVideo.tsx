"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type ConexionLenta = { saveData?: boolean; effectiveType?: string };

/**
 * Video de fondo del inicio: sin sonido, en bucle y sin controles. Solo corre mientras se ve
 * (así no gasta batería). Con "menos movimiento", con ahorro de datos o conexión muy lenta se
 * queda la imagen fija: la página se ve completa igual.
 */
export function FondoVideo({ className }: { className?: string }) {
  const quieto = useReducedMotion() ?? false;
  const ref = useRef<HTMLVideoElement>(null);
  const [soloImagen, setSoloImagen] = useState(false);

  useEffect(() => {
    const c = (navigator as Navigator & { connection?: ConexionLenta }).connection;
    if (c?.saveData || c?.effectiveType === "slow-2g" || c?.effectiveType === "2g") setSoloImagen(true);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || quieto || soloImagen) return;
    const o = new IntersectionObserver(([x]) => {
      if (x?.isIntersecting) void v.play().catch(() => undefined);
      else v.pause();
    });
    o.observe(v);
    return () => o.disconnect();
  }, [quieto, soloImagen]);

  const poster = `${BASE}/video/fondo.jpg`;

  if (quieto || soloImagen) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className={className} src={poster} alt="" aria-hidden="true" decoding="async" />;
  }

  return (
    <video
      ref={ref}
      className={className}
      src={`${BASE}/video/fondo.mp4`}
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
