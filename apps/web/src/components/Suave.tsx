"use client";

import { useReducedMotion } from "motion/react";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { EVENTO_BIENVENIDA_CERRADA } from "./Escribiendo";

/**
 * Scroll con inercia, como en los sitios premiados: la página "se desliza" en vez de saltar.
 * Solo con ratón o trackpad (en el celular el desplazamiento nativo ya es suave). Se apaga con "menos movimiento".
 * Mientras la bienvenida está abierta no se desplaza.
 */
export function Suave() {
  const quieto = useReducedMotion() ?? false;

  useEffect(() => {
    // En pantallas táctiles el desplazamiento nativo ya es suave: no se enciende un ciclo de dibujo extra.
    if (quieto || window.matchMedia("(pointer: coarse)").matches) return;
    // lerp más alto = la página responde más rápido a la rueda (0.09 se sentía "pesada").
    const lenis = new Lenis({ lerp: 0.14, smoothWheel: true, anchors: { offset: -64 } });
    let marco = 0;
    const raf = (t: number) => {
      lenis.raf(t);
      marco = requestAnimationFrame(raf);
    };
    marco = requestAnimationFrame(raf);

    const abierta = Boolean(document.querySelector(".bienvenida")) && document.documentElement.dataset.bienvenida !== "vista";
    const arrancar = () => lenis.start();
    if (abierta) {
      lenis.stop();
      window.addEventListener(EVENTO_BIENVENIDA_CERRADA, arrancar, { once: true });
    }
    return () => {
      window.removeEventListener(EVENTO_BIENVENIDA_CERRADA, arrancar);
      cancelAnimationFrame(marco);
      lenis.destroy();
    };
  }, [quieto]);

  return null;
}
