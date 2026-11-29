"use client";

import { useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { EVENTO_BIENVENIDA_CERRADA } from "./Escribiendo";

const TITULOS = ".titulo-2:not([data-sin-dividir]), .quien__titulo, .acto__titulo, [data-dividir]";
const BLOQUES = ".bajada:not(.manifiesto__palabras), .quien__bajada, .quien__lista li, .pedir__intro p, [data-revela]";

/**
 * Efectos de la página, todos juntos para que sean fáciles de apagar:
 * - Los títulos se "descubren" palabra por palabra al entrar en pantalla (después de la bienvenida).
 * - Los párrafos y las tarjetas suben suavemente.
 * - Los botones principales se acercan un poquito al puntero (efecto imán).
 * - Las tarjetas con [data-inclina] se inclinan según dónde pase el puntero.
 * Con "menos movimiento" no se activa nada, y sin JavaScript la página se ve completa.
 */
export function Efectos() {
  const quieto = useReducedMotion() ?? false;

  // Revelado de títulos y bloques.
  useEffect(() => {
    if (quieto) return;
    const html = document.documentElement;
    let o: IntersectionObserver | null = null;

    const preparar = () => {
      html.classList.add("js-efectos");
      document.querySelectorAll<HTMLElement>(TITULOS).forEach((el) => {
        if (el.dataset.dividido) return;
        el.dataset.dividido = "1";
        const texto = el.textContent ?? "";
        el.setAttribute("aria-label", texto);
        el.textContent = "";
        texto.split(" ").forEach((palabra, i, todas) => {
          const caja = document.createElement("span");
          caja.className = "rv-palabra";
          caja.setAttribute("aria-hidden", "true");
          const dentro = document.createElement("span");
          dentro.textContent = palabra;
          dentro.style.setProperty("--i", String(i));
          caja.appendChild(dentro);
          el.appendChild(caja);
          if (i < todas.length - 1) el.appendChild(document.createTextNode(" "));
        });
        el.classList.add("rv");
      });
      document.querySelectorAll<HTMLElement>(BLOQUES).forEach((el, i) => {
        el.classList.add("rv", "rv-bloque");
        if (!el.style.getPropertyValue("--i")) el.style.setProperty("--i", String(i % 4));
      });
      o = new IntersectionObserver(
        (entradas) => {
          for (const e of entradas) {
            if (e.isIntersecting) {
              e.target.classList.add("rv--vista");
              o?.unobserve(e.target);
            }
          }
        },
        { threshold: 0.2, rootMargin: "0px 0px -6% 0px" },
      );
      document.querySelectorAll(".rv").forEach((el) => o?.observe(el));
    };

    const abierta = Boolean(document.querySelector(".bienvenida")) && html.dataset.bienvenida !== "vista";
    if (abierta) window.addEventListener(EVENTO_BIENVENIDA_CERRADA, preparar, { once: true });
    else preparar();

    return () => {
      window.removeEventListener(EVENTO_BIENVENIDA_CERRADA, preparar);
      o?.disconnect();
      html.classList.remove("js-efectos");
    };
  }, [quieto]);

  // Imán en los botones principales e inclinación de tarjetas (solo con ratón).
  useEffect(() => {
    if (quieto || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let marco = 0;
    let ultimo: PointerEvent | null = null;

    const trabajar = () => {
      marco = 0;
      const e = ultimo;
      if (!e) return;
      for (const b of document.querySelectorAll<HTMLElement>(".boton--accion, .boton--grande, .cabecera__marca")) {
        const r = b.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const cerca = Math.abs(dx) < r.width / 2 + 40 && Math.abs(dy) < r.height / 2 + 40;
        b.style.transition = cerca ? "transform 90ms ease-out" : "transform 420ms cubic-bezier(0.16, 1, 0.3, 1)";
        b.style.transform = cerca ? `translate(${(dx * 0.18).toFixed(1)}px, ${(dy * 0.28).toFixed(1)}px)` : "";
      }
      const t = (e.target as Element | null)?.closest<HTMLElement>("[data-inclina]");
      document.querySelectorAll<HTMLElement>("[data-inclina]").forEach((c) => {
        if (c !== t) {
          c.style.setProperty("--rx", "0deg");
          c.style.setProperty("--ry", "0deg");
        }
      });
      if (t) {
        const r = t.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        t.style.setProperty("--rx", `${(-py * 7).toFixed(2)}deg`);
        t.style.setProperty("--ry", `${(px * 9).toFixed(2)}deg`);
        t.style.setProperty("--brillo-x", `${((px + 0.5) * 100).toFixed(0)}%`);
        t.style.setProperty("--brillo-y", `${((py + 0.5) * 100).toFixed(0)}%`);
      }
    };

    const mover = (e: PointerEvent) => {
      ultimo = e;
      if (!marco) marco = requestAnimationFrame(trabajar);
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => {
      cancelAnimationFrame(marco);
      window.removeEventListener("pointermove", mover);
      document.querySelectorAll<HTMLElement>(".boton--accion, .boton--grande, .cabecera__marca").forEach((b) => {
        b.style.transform = "";
        b.style.transition = "";
      });
    };
  }, [quieto]);

  return null;
}
