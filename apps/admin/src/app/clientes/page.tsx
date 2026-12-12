"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { clientesCrm, mensajeDeError, NOMBRE_SEGMENTO, soles, type ClienteCrm, type SegmentoCliente } from "@illari/db";
import { hace, PildoraSegmento } from "@/componentes/ClienteUi";
import { Cabeza, Cargando, ErrorAviso } from "@/componentes/Comunes";
import { SoloAdmin } from "@/componentes/Guardia";

type Filtro = "todos" | "marcha" | SegmentoCliente;
type Orden = "reciente" | "pedidos" | "ingreso" | "nombre";

const FILTROS: { id: Filtro; texto: string }[] = [
  { id: "todos", texto: "Todos" },
  { id: "marcha", texto: "Con pedido en marcha" },
  { id: "frecuente", texto: NOMBRE_SEGMENTO.frecuente },
  { id: "regular", texto: NOMBRE_SEGMENTO.regular },
  { id: "dormido", texto: NOMBRE_SEGMENTO.dormido },
  { id: "nuevo", texto: NOMBRE_SEGMENTO.nuevo },
];

const ORDENES: { id: Orden; texto: string }[] = [
  { id: "reciente", texto: "Pidió hace menos" },
  { id: "pedidos", texto: "Más pedidos" },
  { id: "ingreso", texto: "Nos dejó más" },
  { id: "nombre", texto: "Nombre (A–Z)" },
];

function Etiquetas({ lista }: { lista: string[] }) {
  if (lista.length === 0) return null;
  return (
    <span className="mini-etiquetas">
      {lista.map((e) => (
        <span key={e} className="mini-etiqueta">
          {e}
        </span>
      ))}
    </span>
  );
}

function Lista() {
  const [todos, setTodos] = useState<ClienteCrm[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [orden, setOrden] = useState<Orden>("reciente");
  const [buscar, setBuscar] = useState("");

  useEffect(() => {
    clientesCrm()
      .then(setTodos)
      .catch((e) => setError(mensajeDeError(e)));
  }, []);

  const cuentas = useMemo(() => {
    const c: Record<Filtro, number> = { todos: 0, marcha: 0, nuevo: 0, regular: 0, frecuente: 0, dormido: 0 };
    for (const x of todos ?? []) {
      c.todos += 1;
      c[x.segmento] += 1;
      if (x.enMarcha > 0) c.marcha += 1;
    }
    return c;
  }, [todos]);

  const visibles = useMemo(() => {
    const q = buscar.trim().toLowerCase();
    const lista = (todos ?? []).filter((x) => {
      if (filtro === "marcha" && x.enMarcha === 0) return false;
      if (filtro !== "todos" && filtro !== "marcha" && x.segmento !== filtro) return false;
      if (!q) return true;
      return `${x.hogar.nombre} ${x.hogar.celular ?? ""} ${x.etiquetas.join(" ")}`.toLowerCase().includes(q);
    });
    const porFecha = (x: ClienteCrm) => x.ultimoPedido ?? "";
    return [...lista].sort((a, b) => {
      if (orden === "pedidos") return b.pedidos - a.pedidos || porFecha(b).localeCompare(porFecha(a));
      if (orden === "ingreso") return b.ingreso - a.ingreso;
      if (orden === "nombre") return a.hogar.nombre.localeCompare(b.hogar.nombre, "es");
      return porFecha(b).localeCompare(porFecha(a)) || b.hogar.creado_en.localeCompare(a.hogar.creado_en);
    });
  }, [todos, filtro, orden, buscar]);

  const hayFiltros = filtro !== "todos" || buscar.trim() !== "";
  const limpiar = () => {
    setFiltro("todos");
    setBuscar("");
  };

  return (
    <div className="apilado apilado--grande">
      <Cabeza titulo="Clientes">
        <Link href="/pedidos/nuevo/" className="boton boton--accion">
          Anotar pedido
        </Link>
      </Cabeza>
      <p className="t-meta" style={{ maxWidth: "62ch" }}>
        Aquí están todas las casas que han escrito o pedido. Cada una se agrupa según lo que ya compró; pasa el cursor por la
        etiqueta de color para ver la regla.
      </p>
      <ErrorAviso mensaje={error} />

      <div className="apilado">
        <div className="chips" role="group" aria-label="Qué clientes ver">
          {FILTROS.map((f) => (
            <button key={f.id} type="button" className="chip" aria-pressed={filtro === f.id} onClick={() => setFiltro(f.id)}>
              {f.texto} <span className="chip__cuenta">{todos ? cuentas[f.id] : "–"}</span>
            </button>
          ))}
        </div>
        <div className="fila">
          <div className="campo">
            <label htmlFor="buscar-cliente">Buscar por nombre, celular o etiqueta</label>
            <input id="buscar-cliente" type="search" value={buscar} onChange={(e) => setBuscar(e.target.value)} autoComplete="off" />
          </div>
          <div className="campo">
            <label htmlFor="orden-cliente">Ordenar por</label>
            <select id="orden-cliente" value={orden} onChange={(e) => setOrden(e.target.value as Orden)}>
              {ORDENES.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.texto}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!todos && !error && <Cargando texto="Abriendo la libreta…" />}

      {todos && (
        <div className="tabla-caja clientes-caja">
          <table className="tabla clientes-tabla">
            <thead>
              <tr>
                <th scope="col">Cliente</th>
                <th scope="col" className="num">
                  Pedidos
                </th>
                <th scope="col">Último pedido</th>
                <th scope="col" className="num">
                  Nos dejó
                </th>
                <th scope="col">Cómo va</th>
                <th scope="col">
                  <span className="solo-lectores">Abrir</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((x) => (
                <tr key={x.hogar.id} className="clientes-fila">
                  <td data-celda="cliente">
                    <Link href={`/cliente/?id=${x.hogar.id}`} className="clientes-nombre">
                      {x.hogar.nombre}
                    </Link>
                    <span className="t-meta">{x.hogar.celular ?? "Sin celular"}</span>
                    <Etiquetas lista={x.etiquetas} />
                  </td>
                  <td className="num" data-celda="pedidos" data-etiqueta="Pedidos">
                    {x.terminados}
                    {x.enMarcha > 0 && <span className="clientes-marcha"> +{x.enMarcha} en marcha</span>}
                  </td>
                  <td data-celda="ultimo" data-etiqueta="Último pedido">
                    {hace(x.ultimoPedido)}
                  </td>
                  <td className="num" data-celda="ingreso" data-etiqueta="Nos dejó">
                    {x.ingreso > 0 ? soles(x.ingreso) : "—"}
                  </td>
                  <td data-celda="segmento">
                    <PildoraSegmento segmento={x.segmento} />
                  </td>
                  <td className="clientes-ir" aria-hidden="true">
                    Ver ficha ›
                  </td>
                </tr>
              ))}
              {visibles.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="clientes-vacio">
                      {hayFiltros ? (
                        <>
                          <strong>Ningún cliente coincide con lo que buscas</strong>
                          <span>Prueba con otro nombre o muestra a todos.</span>
                          <button type="button" className="boton boton--suave boton--chico" onClick={limpiar}>
                            Quitar filtros
                          </button>
                        </>
                      ) : (
                        <>
                          <strong>Todavía no hay clientes</strong>
                          <span>Aparecen aquí cuando alguien hace su primera solicitud o anotas un pedido por WhatsApp.</span>
                          <Link href="/pedidos/nuevo/" className="boton boton--accion boton--chico">
                            Anotar pedido
                          </Link>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
      {todos && todos.length >= 1000 && (
        <p className="aviso">Se muestran los primeros 1000 clientes. Usa el buscador para encontrar a alguien en particular.</p>
      )}
    </div>
  );
}

export default function Pagina() {
  return (
    <SoloAdmin>
      <Lista />
    </SoloAdmin>
  );
}
