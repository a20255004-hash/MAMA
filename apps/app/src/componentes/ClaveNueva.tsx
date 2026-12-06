"use client";

import { useState, type FormEvent } from "react";
import { cambiarClave, mensajeDeError } from "@illari/db";
import { ErrorAviso } from "./Comunes";

/**
 * Formulario para elegir una clave nueva. Se usa al llegar desde el enlace del correo («Olvidé mi clave»)
 * y también dentro de Mi casa, para cambiarla cuando se quiera.
 */
export function ClaveNueva({
  titulo = "Elige tu clave nueva",
  nivel = 3,
  alTerminar,
  alSaltar,
}: {
  titulo?: string;
  /** Nivel del título (2 o 3) según dónde se coloque. */
  nivel?: 2 | 3;
  /** Se llama cuando la clave ya quedó cambiada. */
  alTerminar?: () => void;
  /** Si se da, aparece «Ahora no» para seguir sin cambiarla. */
  alSaltar?: () => void;
}) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [listo, setListo] = useState(false);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formulario = e.currentTarget;
    const f = new FormData(formulario);
    const clave = String(f.get("clave-nueva") ?? "");
    const repetida = String(f.get("clave-repetida") ?? "");
    if (clave.length < 8) return setError("La clave debe tener al menos 8 caracteres.");
    if (clave !== repetida) return setError("Las dos claves no son iguales. Revísalas e inténtalo otra vez.");
    setEnviando(true);
    try {
      await cambiarClave(clave);
      formulario.reset();
      setListo(true);
      alTerminar?.();
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  const Titulo = nivel === 2 ? "h2" : "h3";

  return (
    <form className="superficie formulario" onSubmit={enviar} noValidate>
      <Titulo className="t-seccion">{titulo}</Titulo>
      <div className="campo">
        <label htmlFor="clave-nueva">Clave nueva</label>
        <input id="clave-nueva" name="clave-nueva" type="password" autoComplete="new-password" required />
        <span className="campo__ayuda">Mínimo 8 caracteres.</span>
      </div>
      <div className="campo">
        <label htmlFor="clave-repetida">Repite la clave</label>
        <input id="clave-repetida" name="clave-repetida" type="password" autoComplete="new-password" required />
      </div>
      <ErrorAviso mensaje={error} />
      {listo && (
        <p className="aviso aviso--bien" role="status">
          Listo: tu clave quedó cambiada.
        </p>
      )}
      <div className="fila-flex">
        <button type="submit" className="boton boton--accion" disabled={enviando}>
          {enviando ? "Guardando…" : "Guardar mi clave"}
        </button>
        {alSaltar && (
          <button type="button" className="enlace" onClick={alSaltar}>
            {listo ? "Seguir" : "Ahora no"}
          </button>
        )}
      </div>
    </form>
  );
}
