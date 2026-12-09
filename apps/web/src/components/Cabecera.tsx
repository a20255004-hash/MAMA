"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Logo } from "@illari/ui";
import { NAV } from "@/lib/textos";
import { Sonido } from "./Sonido";

/**
 * Cabecera fija con fondo propio, para que ningún texto de la página se le encime.
 * En pantallas grandes muestra los enlaces; en el celular, un menú que se abre a pantalla completa.
 */
export function Cabecera() {
  const [abierto, setAbierto] = useState(false);
  const quieto = useReducedMotion() ?? false;

  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAbierto(false);
    };
    window.addEventListener("keydown", alTeclear);
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", alTeclear);
      document.documentElement.style.overflow = "";
    };
  }, [abierto]);

  return (
    <>
      <header className="cabecera">
        <a className="cabecera__marca" href="#inicio" onClick={() => setAbierto(false)}>
          <Logo />
        </a>
        <nav className="cabecera__nav" aria-label="Secciones">
          {NAV.map((n) => (
            <a key={n.href} href={n.href}>
              {n.texto}
            </a>
          ))}
        </nav>
        <div className="cabecera__lado">
          <Sonido />
          <a className="boton boton--borde boton--chico cabecera__entrar" href="app/">
            Mi cuenta
          </a>
          <a className="boton boton--accion boton--chico cabecera__pedir" href="#pedir">
            Pedir
          </a>
          <button
            type="button"
            className="menu-boton"
            aria-expanded={abierto}
            aria-controls="menu-movil"
            aria-label={abierto ? "Cerrar el menú" : "Abrir el menú"}
            onClick={() => setAbierto((a) => !a)}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
      </header>

      <AnimatePresence>
        {abierto && (
          <motion.nav
            id="menu-movil"
            className="menu-movil"
            aria-label="Menú"
            initial={quieto ? false : { opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={quieto ? undefined : { opacity: 0, y: -16 }}
            transition={{ duration: quieto ? 0 : 0.25, ease: [0.16, 1, 0.3, 1] }}
          >
            <ul>
              {NAV.map((n, i) => (
                <li key={n.href} style={{ ["--i" as string]: i }}>
                  <a href={n.href} onClick={() => setAbierto(false)}>
                    <span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    {n.texto}
                  </a>
                </li>
              ))}
            </ul>
            <a className="boton boton--accion boton--grande" href="#pedir" onClick={() => setAbierto(false)}>
              Quiero mi compra
            </a>
            <a className="boton boton--borde boton--grande" href="app/">
              Ya soy cliente: entrar a mi cuenta
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
