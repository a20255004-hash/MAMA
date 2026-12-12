"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  anotarPedido,
  celularValido,
  hogaresPorCelular,
  mensajeDeError,
  MODALIDADES,
  NOMBRE_MODALIDAD,
  NOMBRE_RECEPCION,
  normalizarCelular,
  RECEPCIONES,
  type Hogar,
  type Modalidad,
  type Recepcion,
} from "@illari/db";
import { Cabeza, ErrorAviso } from "@/componentes/Comunes";
import { SoloAdmin } from "@/componentes/Guardia";
import { useSesion } from "@/componentes/Sesion";

const AYUDA_MODALIDAD: Record<Modalidad, string> = {
  paquete: "Pide un paquete ya armado",
  lista: "Te dice qué quiere y cuánto",
  delegada: "Confía en que elijamos",
  caseros: "Quiere sus puestos de siempre",
};

const AYUDA_RECEPCION: Record<Recepcion, string> = {
  domicilio: "Se lo llevamos a casa",
  recojo: "Coordina para recogerlo",
};

type Campo = "celular" | "nombre" | "modalidad" | "recepcion";
const ORDEN: Campo[] = ["celular", "nombre", "modalidad", "recepcion"];

type Datos = { celular: string; nombre: string; modalidad: Modalidad | ""; recepcion: Recepcion | "" };

function problema(campo: Campo, d: Datos, conocida: boolean): string | null {
  if (campo === "celular") return celularValido(normalizarCelular(d.celular)) ? null : "Escribe los 9 dígitos del celular; empieza con 9.";
  if (campo === "nombre") {
    if (conocida) return null;
    return d.nombre.trim().length >= 2 ? null : "Escribe el nombre de quien pide.";
  }
  if (campo === "modalidad") return d.modalidad ? null : "Elige cómo quiere comprar.";
  return d.recepcion ? null : "Elige cómo lo va a recibir.";
}

function Anotar() {
  const router = useRouter();
  const { perfil } = useSesion();
  const [datos, setDatos] = useState<Datos>({ celular: "", nombre: "", modalidad: "", recepcion: "" });
  const [nota, setNota] = useState("");
  const [errores, setErrores] = useState<Partial<Record<Campo, string>>>({});
  const [busqueda, setBusqueda] = useState<{ celular: string; hogares: Hogar[] } | null>(null);
  const [elegida, setElegida] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const enCurso = useRef(false);
  /** El campo al que se lleva el cursor al guardar conserva su aviso. */
  const senalado = useRef<Campo | null>(null);

  const celular = normalizarCelular(datos.celular);
  const hogares = busqueda && busqueda.celular === celular ? busqueda.hogares : [];
  const casa = hogares.find((h) => h.id === elegida) ?? hogares[0] ?? null;

  // En cuanto el celular está completo, se busca si esa casa ya está anotada.
  useEffect(() => {
    if (!celularValido(celular)) return;
    let vigente = true;
    hogaresPorCelular(perfil.ciudad_id, celular)
      .then((h) => {
        if (!vigente) return;
        setBusqueda({ celular, hogares: h });
        if (h.length > 0) setErrores((e) => ({ ...e, nombre: undefined }));
      })
      // Si falla, no pasa nada: al guardar se vuelve a buscar y ahí se muestra el problema.
      .catch(() => undefined);
    return () => {
      vigente = false;
    };
  }, [celular, perfil.ciudad_id]);

  // Si se llega desde la ficha de un cliente, su celular ya viene escrito.
  useEffect(() => {
    const previo = new URLSearchParams(window.location.search).get("celular");
    if (previo) setDatos((d) => ({ ...d, celular: normalizarCelular(previo) }));
  }, []);

  function cambiar(cambio: Partial<Datos>) {
    setDatos((d) => ({ ...d, ...cambio }));
    setErrores((e) => {
      const copia = { ...e };
      for (const k of Object.keys(cambio) as Campo[]) delete copia[k];
      return copia;
    });
  }

  /** Se revisa al salir del campo; al volver a entrar, el aviso se quita. */
  const revision = (campo: "celular" | "nombre") => ({
    onBlur: () => setErrores((e) => ({ ...e, [campo]: problema(campo, datos, hogares.length > 0) ?? undefined })),
    onFocus: () => {
      if (senalado.current === campo) senalado.current = null;
      else setErrores((e) => ({ ...e, [campo]: undefined }));
    },
    "aria-invalid": errores[campo] ? true : undefined,
  });

  async function guardar(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (enCurso.current) return;
    enCurso.current = true;
    setGuardando(true);
    setError(null);
    const formulario = ev.currentTarget;
    let salio = false;
    try {
      const encontrados = celularValido(celular) ? await hogaresPorCelular(perfil.ciudad_id, celular) : [];
      if (celularValido(celular)) setBusqueda({ celular, hogares: encontrados });

      const nuevos: Partial<Record<Campo, string>> = {};
      for (const c of ORDEN) {
        const p = problema(c, datos, encontrados.length > 0);
        if (p) nuevos[c] = p;
      }
      setErrores(nuevos);
      const primero = ORDEN.find((c) => nuevos[c]);
      if (primero) {
        const control = formulario.querySelector<HTMLInputElement>(`[name="${primero}"]`);
        control?.scrollIntoView({ block: "center" });
        senalado.current = primero;
        control?.focus({ preventScroll: true });
        return;
      }

      const pedido = await anotarPedido({
        ciudadId: perfil.ciudad_id,
        celular,
        nombre: datos.nombre,
        modalidad: datos.modalidad as Modalidad,
        recepcion: datos.recepcion as Recepcion,
        nota,
        hogarId: casa?.id,
      });
      salio = true;
      router.push(`/pedido/?id=${pedido.id}`);
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      if (!salio) {
        enCurso.current = false;
        setGuardando(false);
      }
    }
  }

  const aviso = (campo: Campo) =>
    errores[campo] ? (
      <p id={`error-${campo}`} className="campo__error" role="alert">
        {errores[campo]}
      </p>
    ) : null;

  return (
    <div className="anotar apilado apilado--grande">
      <Link href="/pedidos/" className="enlace" style={{ justifySelf: "start" }}>
        ← Pedidos
      </Link>
      <div>
        <Cabeza titulo="Anotar pedido" />
        <p className="t-suave">Para quien pide por WhatsApp o llamada. No necesita tener cuenta.</p>
      </div>

      <form className="formulario" onSubmit={(e) => void guardar(e)} noValidate>
        <div className="apilado">
          <div className="campo">
            <label htmlFor="celular">Celular</label>
            <input
              id="celular"
              name="celular"
              type="tel"
              inputMode="tel"
              autoComplete="off"
              required
              value={datos.celular}
              onChange={(e) => cambiar({ celular: e.target.value })}
              aria-describedby={errores.celular ? "error-celular" : "ayuda-celular"}
              {...revision("celular")}
            />
            {aviso("celular") ?? (
              <p id="ayuda-celular" className="campo__ayuda">
                9 dígitos. Puedes pegarlo desde WhatsApp.
              </p>
            )}
          </div>

          <div role="status">
            {casa && (
              <div className="casa-conocida">
                <p className="t-meta">Este celular ya está anotado</p>
                <p className="casa-conocida__nombre">{casa.nombre}</p>
                <p className="t-meta">
                  El pedido se guarda en su misma casa{casa.perfil_id ? " y lo verá en su app" : ""}.
                </p>
              </div>
            )}
          </div>

          {hogares.length > 1 && (
            <div className="campo">
              <label htmlFor="casa">Hay más de una casa con este celular</label>
              <select id="casa" value={casa?.id ?? ""} onChange={(e) => setElegida(e.target.value)}>
                {hogares.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.nombre}
                    {h.perfil_id ? " (con app)" : ""}
                  </option>
                ))}
              </select>
            </div>
          )}

          {!casa && (
            <div className="campo">
              <label htmlFor="nombre">Nombre</label>
              <input
                id="nombre"
                name="nombre"
                autoComplete="off"
                autoCapitalize="words"
                maxLength={80}
                required
                value={datos.nombre}
                onChange={(e) => cambiar({ nombre: e.target.value })}
                aria-describedby={errores.nombre ? "error-nombre" : undefined}
                {...revision("nombre")}
              />
              {aviso("nombre")}
            </div>
          )}
        </div>

        <fieldset aria-describedby={errores.modalidad ? "error-modalidad" : undefined}>
          <legend className="t-seccion">¿Cómo quiere comprar?</legend>
          <div className="apilado apilado--chico">
            <div className="opciones">
              {MODALIDADES.map((m) => (
                <label key={m} className="opcion">
                  <input type="radio" name="modalidad" value={m} checked={datos.modalidad === m} onChange={() => cambiar({ modalidad: m })} />
                  <span>
                    <strong>{NOMBRE_MODALIDAD[m]}</strong>
                    <span>{AYUDA_MODALIDAD[m]}</span>
                  </span>
                </label>
              ))}
            </div>
            {aviso("modalidad")}
          </div>
        </fieldset>

        <fieldset aria-describedby={errores.recepcion ? "error-recepcion" : undefined}>
          <legend className="t-seccion">¿Cómo lo recibe?</legend>
          <div className="apilado apilado--chico">
            <div className="opciones">
              {RECEPCIONES.map((r) => (
                <label key={r} className="opcion">
                  <input type="radio" name="recepcion" value={r} checked={datos.recepcion === r} onChange={() => cambiar({ recepcion: r })} />
                  <span>
                    <strong>{NOMBRE_RECEPCION[r]}</strong>
                    <span>{AYUDA_RECEPCION[r]}</span>
                  </span>
                </label>
              ))}
            </div>
            {aviso("recepcion")}
          </div>
        </fieldset>

        <div className="campo">
          <label htmlFor="nota">Nota (si hace falta)</label>
          <textarea id="nota" name="nota" maxLength={1200} value={nota} onChange={(e) => setNota(e.target.value)} aria-describedby="ayuda-nota" />
          <p id="ayuda-nota" className="campo__ayuda">
            {datos.recepcion === "domicilio" ? "Anota la dirección, la referencia y para cuándo lo quiere." : "Anota para cuándo lo quiere y lo que te pidió."} Si
            la persona usa la app, también la verá.
          </p>
        </div>

        <div className="apilado apilado--chico">
          <ErrorAviso mensaje={error} />
          <button type="submit" className="boton boton--accion boton--grande boton--ancho" aria-busy={guardando}>
            {guardando ? "Guardando…" : "Guardar y añadir productos"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function Pagina() {
  return (
    <SoloAdmin>
      <Anotar />
    </SoloAdmin>
  );
}
