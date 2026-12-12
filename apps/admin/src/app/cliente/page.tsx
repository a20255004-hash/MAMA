"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState, type FormEvent } from "react";
import {
  agregarEtiqueta,
  agregarNotaCliente,
  borrarNotaCliente,
  cuentaDeHogar,
  diasDesde,
  fechaCorta,
  fechaHora,
  fichaCliente,
  mensajeDeError,
  NOMBRE_MODALIDAD,
  NOMBRE_RECEPCION,
  quitarEtiqueta,
  REGLA_SEGMENTO,
  segmentoDe,
  soles,
  TERMINADOS_DEL_PEDIDO,
  type CaseroHogar,
  type FichaCliente,
  type PreferenciaHogar,
} from "@illari/db";
import { hace, PildoraSegmento } from "@/componentes/ClienteUi";
import { Cargando, ErrorAviso, EtiquetaEstado, enlaceCliente } from "@/componentes/Comunes";
import { SoloAdmin } from "@/componentes/Guardia";

/** Qué hacer si falta el producto, dicho desde el equipo (no desde el cliente). */
const SI_NO_HAY = {
  consultar: "avisarle antes de cambiarlo",
  similar: "cambiarlo por algo similar",
  omitir: "no llevarlo",
} as const;

/** Etiquetas que se pueden poner con un toque; cada quien puede escribir las suyas. */
const SUGERIDAS = ["Prefiere llamada", "Familia grande", "Tiene negocio", "Recoge en el mercado"];

function Ficha() {
  const id = useSearchParams().get("id");
  const [f, setF] = useState<FichaCliente | null | undefined>(undefined);
  const [casa, setCasa] = useState<{ caseros: CaseroHogar[]; preferencias: PreferenciaHogar[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [etiqueta, setEtiqueta] = useState("");
  const [nota, setNota] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [porBorrar, setPorBorrar] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (!id) {
      setF(null);
      return;
    }
    try {
      const [ficha, cuenta] = await Promise.all([fichaCliente(id), cuentaDeHogar(id)]);
      setF(ficha);
      setCasa(cuenta);
    } catch (e) {
      setError(mensajeDeError(e));
    }
  }, [id]);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  async function hacer(accion: () => Promise<void>) {
    setOcupado(true);
    setError(null);
    try {
      await accion();
      await cargar();
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setOcupado(false);
    }
  }

  function ponerEtiqueta(texto: string) {
    if (!f) return;
    void hacer(async () => {
      await agregarEtiqueta(f.hogar.id, texto);
      setEtiqueta("");
    });
  }

  function guardarNota(e: FormEvent) {
    e.preventDefault();
    if (!f) return;
    void hacer(async () => {
      await agregarNotaCliente(f.hogar.id, nota);
      setNota("");
    });
  }

  if (f === undefined) return error ? <ErrorAviso mensaje={error} /> : <Cargando texto="Buscando a esta persona…" />;
  if (f === null) {
    return (
      <div className="vacio">
        <h2 className="t-seccion" style={{ color: "var(--tinta)" }}>
          No encontramos a este cliente
        </h2>
        <p>Puede que se haya borrado o que el enlace esté incompleto.</p>
        <Link href="/clientes/" className="boton boton--suave">
          Volver a Clientes
        </Link>
      </div>
    );
  }

  const { hogar } = f;
  const validos = f.pedidos.filter((p) => p.estado !== "cancelado");
  const terminados = validos.filter((p) => TERMINADOS_DEL_PEDIDO.includes(p.estado)).length;
  const enMarcha = validos.length - terminados;
  const ultimo = validos[0]?.creado_en ?? null;
  const segmento = segmentoDe(terminados, ultimo);
  const primerNombre = hogar.nombre.split(" ")[0] ?? hogar.nombre;
  const dias = diasDesde(ultimo);
  const saludo =
    segmento === "dormido"
      ? `Hola ${primerNombre}, ¿cómo estás? Te escribo de Illari. Hace un tiempo que no vamos al mercado por ti. Cuando quieras, cuéntame qué necesitas y lo vemos.`
      : `Hola ${primerNombre}, te escribo de Illari.`;
  const wa = enlaceCliente(hogar.celular, saludo);
  const hechas = new Set(f.etiquetas.map((x) => x.etiqueta.toLowerCase()));

  return (
    <div className="apilado apilado--grande ficha">
      <p>
        <Link href="/clientes/" className="enlace">
          ‹ Todos los clientes
        </Link>
      </p>

      <header className="ficha__cabeza">
        <span className="ficha__inicial" aria-hidden="true">
          {hogar.nombre.trim().charAt(0).toUpperCase()}
        </span>
        <div className="ficha__quien">
          <h1 className="t-pagina">{hogar.nombre}</h1>
          <p className="t-meta">
            {hogar.celular ?? "Sin celular"} · Cliente desde {fechaCorta(hogar.creado_en)}
            {hogar.perfil_id ? " · Tiene cuenta en la app" : " · Sin cuenta en la app"}
          </p>
          <p className="ficha__segmento">
            <PildoraSegmento segmento={segmento} />
            <span className="t-meta">{REGLA_SEGMENTO[segmento]}</span>
          </p>
        </div>
        <div className="fila-flex ficha__acciones">
          {wa && (
            <a href={wa} target="_blank" rel="noreferrer" className="boton boton--accion">
              Escribirle por WhatsApp
            </a>
          )}
          <Link
            href={hogar.celular ? `/pedidos/nuevo/?celular=${hogar.celular}` : "/pedidos/nuevo/"}
            className="boton boton--borde"
          >
            Anotar pedido
          </Link>
        </div>
      </header>

      <ErrorAviso mensaje={error} />

      <dl className="ficha__cifras">
        <div>
          <dt>Pedidos terminados</dt>
          <dd>{terminados}</dd>
        </div>
        <div>
          <dt>En marcha</dt>
          <dd>{enMarcha}</dd>
        </div>
        <div>
          <dt>Último pedido</dt>
          <dd className="ficha__cifra-texto">{hace(ultimo)}</dd>
        </div>
        <div>
          <dt>Nos dejó</dt>
          <dd>{f.ingreso > 0 ? soles(f.ingreso) : "—"}</dd>
          <dd className="t-meta">servicio y delivery</dd>
        </div>
      </dl>

      <div className="ficha__cuerpo">
        <div className="apilado apilado--grande">
          <section className="apilado" aria-labelledby="t-pide">
            <h2 id="t-pide" className="t-seccion">
              Lo que más pide
            </h2>
            {f.frecuentes.length > 0 ? (
              <ol className="papelito">
                {f.frecuentes.map((p) => (
                  <li key={p.descripcion}>
                    <span className="papelito__nombre">{p.descripcion}</span>
                    <span className="papelito__veces">×{p.veces}</span>
                    {p.preferencia && <span className="papelito__nota">{p.preferencia}</span>}
                  </li>
                ))}
              </ol>
            ) : (
              <div className="vacio vacio--chico">
                <p>
                  <strong>Todavía no hay compras que recordar.</strong>
                </p>
                <p className="t-meta">Cuando haga su primer pedido, aquí aparece lo que más le gusta.</p>
              </div>
            )}
          </section>

          <section className="apilado" aria-labelledby="t-pedidos">
            <h2 id="t-pedidos" className="t-seccion">
              Sus pedidos
            </h2>
            {f.pedidos.length === 0 ? (
              <div className="vacio vacio--chico">
                <p>
                  <strong>Todavía no tiene pedidos.</strong>
                </p>
                <p className="t-meta">Anota el primero cuando te lo pida por WhatsApp o por llamada.</p>
                <Link
                  href={hogar.celular ? `/pedidos/nuevo/?celular=${hogar.celular}` : "/pedidos/nuevo/"}
                  className="boton boton--accion boton--chico"
                >
                  Anotar pedido
                </Link>
              </div>
            ) : (
              <div className="panel">
                {f.pedidos.map((p) => (
                  <Link key={p.id} href={`/pedido/?id=${p.id}`} className="fila-pedido">
                    <span className="fila-pedido__arriba">
                      <strong>#{p.numero}</strong>
                      <EtiquetaEstado estado={p.estado} />
                    </span>
                    <span className="t-meta">
                      {NOMBRE_MODALIDAD[p.modalidad]} · {NOMBRE_RECEPCION[p.recepcion]} · {p.productos}{" "}
                      {p.productos === 1 ? "producto" : "productos"} · {fechaCorta(p.creado_en)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="apilado apilado--grande">
          <section className="apilado" aria-labelledby="t-etiquetas">
            <h2 id="t-etiquetas" className="t-seccion">
              Etiquetas
            </h2>
            {f.etiquetas.length > 0 && (
              <ul className="ficha__etiquetas">
                {f.etiquetas.map((x) => (
                  <li key={x.id} className="mini-etiqueta mini-etiqueta--grande">
                    {x.etiqueta}
                    <button
                      type="button"
                      aria-label={`Quitar la etiqueta ${x.etiqueta}`}
                      disabled={ocupado}
                      onClick={() => void hacer(() => quitarEtiqueta(x.id))}
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="chips">
              {SUGERIDAS.filter((s) => !hechas.has(s.toLowerCase())).map((s) => (
                <button key={s} type="button" className="chip chip--chico" disabled={ocupado} onClick={() => ponerEtiqueta(s)}>
                  + {s}
                </button>
              ))}
            </div>
            <form
              className="ficha__linea"
              onSubmit={(e) => {
                e.preventDefault();
                if (etiqueta.trim()) ponerEtiqueta(etiqueta);
              }}
            >
              <div className="campo">
                <label htmlFor="etiqueta-nueva">Otra etiqueta</label>
                <input
                  id="etiqueta-nueva"
                  value={etiqueta}
                  maxLength={30}
                  onChange={(e) => setEtiqueta(e.target.value)}
                  autoComplete="off"
                />
              </div>
              <button type="submit" className="boton boton--suave" disabled={ocupado || !etiqueta.trim()}>
                Agregar
              </button>
            </form>
          </section>

          <section className="apilado" aria-labelledby="t-notas">
            <h2 id="t-notas" className="t-seccion">
              Notas del equipo
            </h2>
            <p className="t-meta">Solo las ve la administración. El cliente nunca las ve.</p>
            <form className="apilado apilado--chico" onSubmit={guardarNota}>
              <div className="campo">
                <label htmlFor="nota-nueva">Qué quieres recordar de esta persona</label>
                <textarea
                  id="nota-nueva"
                  rows={3}
                  maxLength={600}
                  value={nota}
                  onChange={(e) => setNota(e.target.value)}
                  placeholder="Por ejemplo: prefiere que le avisemos antes de llegar."
                />
              </div>
              <div>
                <button type="submit" className="boton boton--suave" disabled={ocupado || !nota.trim()}>
                  Guardar nota
                </button>
              </div>
            </form>
            {f.notas.length === 0 ? (
              <p className="t-meta">Aún no hay notas.</p>
            ) : (
              <ul className="ficha__notas">
                {f.notas.map((n) => (
                  <li key={n.id}>
                    <p>{n.texto}</p>
                    <p className="t-meta">
                      {n.autor} · {fechaHora(n.creado_en)}
                      {" · "}
                      {porBorrar === n.id ? (
                        <>
                          <button
                            type="button"
                            className="enlace"
                            disabled={ocupado}
                            onClick={() =>
                              void hacer(async () => {
                                await borrarNotaCliente(n.id);
                                setPorBorrar(null);
                              })
                            }
                          >
                            Sí, borrar
                          </button>
                          {" · "}
                          <button type="button" className="enlace" onClick={() => setPorBorrar(null)}>
                            No
                          </button>
                        </>
                      ) : (
                        <button type="button" className="enlace" onClick={() => setPorBorrar(n.id)}>
                          Borrar
                        </button>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="apilado" aria-labelledby="t-casa">
            <h2 id="t-casa" className="t-seccion">
              Su casa
            </h2>
            <dl className="ficha__datos">
              <div>
                <dt>Personas</dt>
                <dd>{hogar.personas ?? "No lo dijo"}</dd>
              </div>
              <div>
                <dt>Presupuesto semanal</dt>
                <dd>{hogar.presupuesto_semanal !== null ? soles(hogar.presupuesto_semanal) : "No lo dijo"}</dd>
              </div>
              {hogar.notas && (
                <div>
                  <dt>Lo que escribió en su casa</dt>
                  <dd>{hogar.notas}</dd>
                </div>
              )}
            </dl>
            {f.direcciones.length > 0 ? (
              <ul className="ficha__lista">
                {f.direcciones.map((d) => (
                  <li key={d.id}>
                    <strong>{d.etiqueta}</strong>
                    <span>
                      {d.direccion}
                      {d.zona ? ` · ${d.zona}` : ""}
                    </span>
                    {d.referencia && <span className="t-meta">{d.referencia}</span>}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="t-meta">Aún no hay direcciones guardadas.</p>
            )}
          </section>

          {casa && (casa.preferencias.length > 0 || casa.caseros.length > 0) && (
            <section className="apilado" aria-labelledby="t-gustos">
              <h2 id="t-gustos" className="t-seccion">
                Cómo le gusta comprar
              </h2>
              {casa.preferencias.length > 0 && (
                <ul className="ficha__lista">
                  {casa.preferencias.map((p) => (
                    <li key={p.id}>
                      <strong>{p.producto}</strong>
                      <span>{p.preferencia || "Sin detalle"}</span>
                      <span className="t-meta">Si no hay: {SI_NO_HAY[p.sustitucion]}</span>
                    </li>
                  ))}
                </ul>
              )}
              {casa.caseros.length > 0 && (
                <>
                  <h3 className="t-meta ficha__subtitulo">Sus caseros de confianza</h3>
                  <ul className="ficha__lista">
                    {casa.caseros.map((c) => (
                      <li key={c.id}>
                        <strong>{c.nombre}</strong>
                        <span>{[c.rubro, c.puesto].filter(Boolean).join(" · ") || "Sin detalle"}</span>
                        {c.nota && <span className="t-meta">{c.nota}</span>}
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </section>
          )}
        </div>
      </div>
      {dias !== null && dias > 0 && segmento === "dormido" && (
        <p className="aviso">
          Hace {dias} días que no pide. El botón de WhatsApp ya trae un saludo escrito; léelo y cámbialo si quieres antes de enviarlo.
        </p>
      )}
    </div>
  );
}

export default function Pagina() {
  return (
    <SoloAdmin>
      <Suspense fallback={<Cargando texto="Abriendo la ficha…" />}>
        <Ficha />
      </Suspense>
    </SoloAdmin>
  );
}
