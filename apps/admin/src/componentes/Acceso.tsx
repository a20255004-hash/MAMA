"use client";

import { useState, type FormEvent } from "react";
import { entrar, mensajeDeError, pedirEnlaceDeAcceso } from "@illari/db";
import { Logo, MARCA } from "@illari/ui";
import { ErrorAviso } from "./Comunes";

type Modo = "clave" | "enlace";

/** Dirección a la que vuelve la persona al tocar el enlace del correo: este mismo panel. */
function urlDeVuelta(): string {
  return `${window.location.origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/`;
}

/**
 * Entrada del panel: solo para el equipo. Se entra con correo y clave, o sin clave con un enlace que llega
 * al correo (sirve para quien olvidó su clave). Las cuentas nuevas se crean en la app de clientes.
 */
export function Acceso() {
  const [modo, setModo] = useState<Modo>("clave");
  const [error, setError] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  function cambiarModo(m: Modo) {
    setModo(m);
    setError(null);
    setAviso(null);
  }

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setAviso(null);
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? "").trim();
    const clave = String(f.get("clave") ?? "");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setError("Revisa tu correo: parece que le falta algo.");
    if (modo === "clave" && !clave) return setError("Escribe tu correo y tu clave.");
    setEnviando(true);
    try {
      if (modo === "enlace") {
        await pedirEnlaceDeAcceso(email, urlDeVuelta());
        setAviso(
          "Listo: te enviamos un enlace a tu correo. Ábrelo desde este mismo aparato y entrarás al panel sin clave. Si no lo ves, revisa el spam.",
        );
      } else {
        await entrar(email, clave);
      }
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="acceso">
      <div className="acceso__caja">
        <div className="apilado apilado--chico">
          <Logo className="acceso__logo" />
          <p className="t-seccion" style={{ color: "var(--accion-osc)" }}>
            {MARCA.nombrePanel}
          </p>
        </div>
        <h1 className="t-pagina">{modo === "clave" ? "Entrar al panel" : "Entrar con un enlace"}</h1>
        {modo === "enlace" && (
          <p className="t-suave">Escribe tu correo y te mandamos un enlace para entrar, sin necesidad de clave.</p>
        )}
        <form className="formulario" onSubmit={enviar} noValidate>
          <div className="campo">
            <label htmlFor="email">Correo</label>
            <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required />
          </div>
          {modo === "clave" && (
            <div className="campo">
              <label htmlFor="clave">Clave</label>
              <input id="clave" name="clave" type="password" autoComplete="current-password" required />
            </div>
          )}
          <ErrorAviso mensaje={error} />
          {aviso && (
            <p className="aviso aviso--bien" role="status">
              {aviso}
            </p>
          )}
          <button type="submit" className="boton boton--accion boton--grande boton--ancho" disabled={enviando}>
            {enviando ? "Un momento…" : modo === "clave" ? "Entrar" : "Enviarme el enlace"}
          </button>
        </form>
        <p className="t-meta">
          {modo === "clave" ? (
            <>
              ¿No recuerdas tu clave?{" "}
              <button type="button" className="enlace" onClick={() => cambiarModo("enlace")}>
                Entra con un enlace a tu correo
              </button>
            </>
          ) : (
            <button type="button" className="enlace" onClick={() => cambiarModo("clave")}>
              Prefiero entrar con mi clave
            </button>
          )}
        </p>
        <p className="t-meta">
          ¿Aún no tienes cuenta? Créala en la{" "}
          <a className="enlace" href="../app/">
            app de clientes
          </a>{" "}
          y pide que te den acceso al equipo.
        </p>
      </div>
    </main>
  );
}
