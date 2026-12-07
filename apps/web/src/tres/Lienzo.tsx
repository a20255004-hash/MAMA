"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { EVENTO_BIENVENIDA_CERRADA, bienvenidaAbierta } from "@/components/Escribiendo";

/** ¿Celular o computadora modesta? Ahí la escena se dibuja con menos detalle para que no se trabe. */
function equipoModesto(): boolean {
  if (typeof window === "undefined") return false;
  const nucleos = navigator.hardwareConcurrency ?? 8;
  const memoria = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return window.matchMedia("(pointer: coarse)").matches || nucleos <= 4 || memoria <= 4;
}

/**
 * Lienzo 3D común. Solo dibuja mientras está a la vista, para no gastar
 * batería en celulares cuando la escena quedó fuera de pantalla. Mientras la bienvenida
 * lo tapa, dibuja solo cuando algo cambia (así deja lista la escena sin gastar nada de más).
 */
export function Lienzo({
  children,
  camara = [0, 0, 7.5],
  fov = 36,
  className,
}: {
  children: ReactNode;
  camara?: [number, number, number];
  fov?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [tapado, setTapado] = useState(false);
  const [modesto] = useState(equipoModesto);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const o = new IntersectionObserver(([e]) => setVisible(e?.isIntersecting ?? true), { rootMargin: "80px" });
    o.observe(el);
    return () => o.disconnect();
  }, []);

  useEffect(() => {
    if (!bienvenidaAbierta()) return;
    setTapado(true);
    const alCerrar = () => setTapado(false);
    window.addEventListener(EVENTO_BIENVENIDA_CERRADA, alCerrar, { once: true });
    return () => window.removeEventListener(EVENTO_BIENVENIDA_CERRADA, alCerrar);
  }, []);

  return (
    <div ref={ref} className={className} aria-hidden="true">
      <Canvas
        dpr={modesto ? [1, 1.25] : [1, 1.5]}
        frameloop={!visible ? "never" : tapado ? "demand" : "always"}
        camera={{ position: camara, fov }}
        gl={{ antialias: !modesto, alpha: true, powerPreference: "high-performance" }}
      >
        <ambientLight intensity={0.35} />
        <directionalLight position={[4, 6, 5]} intensity={2.2} color="#ffe2bd" />
        <directionalLight position={[-6, -2, -4]} intensity={0.9} color="#ffd9c2" />
        {/* Estudio de luces propio: da los reflejos sin descargar nada. */}
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={5} position={[0, 5, 2]} scale={[10, 4, 1]} color="#fff3e0" />
          <Lightformer form="rect" intensity={2.5} position={[-6, 1, 2]} scale={[3, 8, 1]} color="#9fe6d2" />
          <Lightformer form="rect" intensity={3} position={[6, -1, 3]} scale={[3, 8, 1]} color="#ffb56b" />
          <Lightformer form="ring" intensity={2} position={[0, -4, -4]} scale={6} color="#ffffff" />
        </Environment>
        {children}
      </Canvas>
    </div>
  );
}
