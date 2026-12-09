"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { emojiDeProducto, Illa, enlaceWhatsApp } from "@illari/ui";
import {
  cuentaDeHogar,
  fechaCorta,
  FRASE_ESTADO,
  mensajeDeError,
  misHabitos,
  misPedidos,
  NOMBRE_MODALIDAD,
  type CaseroHogar,
  type Habito,
  type ItemNuevo,
  type PedidoResumen,
  type PreferenciaHogar,
  type UltimoPedido,
} from "@illari/db";
import { Cargando, ErrorAviso, EtiquetaEstado, Vacio } from "@/componentes/Comunes";
import { useSesion } from "@/componentes/Sesion";

function saludoDeLaHora(): string {
  const h = new Date().getHours();
  return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
}

function FilaPedido({ p }: { p: PedidoResumen }) {
  const n = p.pedido_items[0]?.count ?? 0;
  return (
    <li>
      <Link className="fila-link" href={`/pedido/?id=${p.id}`}>
        <span className="pedido-fila__arriba">
          <span className="pedido-fila__titulo">Pedido #{p.numero}</span>
          <EtiquetaEstado estado={p.estado} />
        </span>
        <span className="t-meta">
          {NOMBRE_MODALIDAD[p.modalidad]} · {n === 0 ? "sin lista" : n === 1 ? "1 producto" : `${n} productos`} ·{" "}
          {fechaCorta(p.creado_en)}
        </span>
        {p.estado !== "cancelado" && p.estado !== "cerrado" && <span className="t-suave">{FRASE_ESTADO[p.estado]}</span>}
      </Link>
    </li>
  );
}

/** Lo que Illa le deja guardado al nuevo pedido para que no tenga que escribirlo otra vez (ver pedido/nuevo). */
const CLAVE_REPETIR = "illari:repetir";

function dichoDeIlla(nombre: string, habitos: Habito[], ultimo: UltimoPedido | null, hayPedidos: boolean): string {
  if (!hayPedidos) return "Cuéntanos qué necesitas y nosotras vamos al mercado por ti.";
  const frecuente = habitos.find((h) => h.veces >= 2);
  if (frecuente) return `Veo que ${frecuente.descripcion.toLowerCase()} no te falta nunca. ¿Lo sumamos otra vez?`;
  if (ultimo) return `La última vez nos pediste ${ultimo.items.length === 1 ? "1 producto" : `${ultimo.items.length} productos`}. Si quieres, hoy repetimos lo mismo${nombre ? `, ${nombre}` : ""}.`;
  return "¿Qué te traemos hoy?";
}

export default function Inicio() {
  const router = useRouter();
  const { perfil, hogar } = useSesion();
  const [habitos, setHabitos] = useState<Habito[]>([]);
  const [ultimo, setUltimo] = useState<UltimoPedido | null>(null);
  const [casa, setCasa] = useState<{ caseros: CaseroHogar[]; preferencias: PreferenciaHogar[] } | null>(null);
  const [elegidos, setElegidos] = useState<string[]>([]);
  const [pedidos, setPedidos] = useState<PedidoResumen[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saludo, setSaludo] = useState("Hola");

  useEffect(() => {
    setSaludo(saludoDeLaHora());
    let vivo = true;
    misPedidos()
      .then((p) => vivo && setPedidos(p))
      .catch((e) => vivo && setError(mensajeDeError(e)));
    // La memoria es un extra: si no carga, el inicio sigue funcionando igual.
    misHabitos()
      .then((m) => {
        if (!vivo) return;
        setHabitos(m.habitos);
        setUltimo(m.ultimoPedido);
      })
      .catch(() => undefined);
    cuentaDeHogar(hogar.id)
      .then((c) => vivo && setCasa(c))
      .catch(() => undefined);
    return () => {
      vivo = false;
    };
  }, [hogar.id]);

  function pedirConMemoria(items: ItemNuevo[]) {
    try {
      sessionStorage.setItem(CLAVE_REPETIR, JSON.stringify(items));
    } catch {
      /* sin almacenamiento: el pedido empieza vacío, nada grave */
    }
    router.push("/pedido/nuevo/");
  }

  const nombre = perfil.nombre.split(" ")[0] ?? "";
  const abiertos = (pedidos ?? []).filter((p) => !["entregado", "cerrado", "cancelado"].includes(p.estado));
  const anteriores = (pedidos ?? []).filter((p) => ["entregado", "cerrado", "cancelado"].includes(p.estado));

  return (
    <div className="apilado apilado--grande">
      <div className="saludo">
        <div className="avatar-illa" aria-hidden="true">
          <Illa gesto="saluda" sinNaranjas />
        </div>
        <div>
          <p className="t-mano saludo__mano">
            {saludo}
            {nombre ? `, ${nombre}` : ""}
          </p>
          <p className="t-suave">{dichoDeIlla(nombre, habitos, ultimo, (pedidos ?? []).length > 0)}</p>
        </div>
      </div>

      <Link href="/pedido/nuevo/" className="boton boton--accion boton--grande boton--ancho">
        Hacer un pedido
      </Link>

      {ultimo && (
        <button type="button" className="boton boton--suave boton--grande boton--ancho" onClick={() => pedirConMemoria(ultimo.items)}>
          Repetir mi pedido #{ultimo.numero}
        </button>
      )}

      <ErrorAviso mensaje={error} />

      {habitos.length > 0 && (
        <section className="apilado apilado--chico" aria-labelledby="h-habitos">
          <h2 id="h-habitos" className="t-titulo">
            Lo que sueles pedir
          </h2>
          <p className="t-suave">Toca lo que quieres y lo pasamos a tu nuevo pedido.</p>
          <div className="chips" role="group" aria-label="Lo que sueles pedir">
            {habitos.slice(0, 12).map((h) => (
              <button
                key={h.clave}
                type="button"
                className="chip"
                aria-pressed={elegidos.includes(h.clave)}
                onClick={() => setElegidos((e) => (e.includes(h.clave) ? e.filter((x) => x !== h.clave) : [...e, h.clave]))}
              >
                <span aria-hidden="true">{emojiDeProducto(h.descripcion)} </span>
                {h.descripcion}
                {h.veces > 1 ? ` · ${h.veces} veces` : ""}
              </button>
            ))}
          </div>
          {elegidos.length > 0 && (
            <button
              type="button"
              className="boton boton--accion"
              style={{ justifySelf: "start" }}
              onClick={() =>
                pedirConMemoria(
                  habitos
                    .filter((h) => elegidos.includes(h.clave))
                    .map((h) => ({
                      productoId: h.productoId,
                      descripcion: h.descripcion,
                      cantidad: h.cantidad,
                      unidad: h.unidad,
                      preferencia: h.preferencia,
                      sustitucion: h.sustitucion,
                    })),
                )
              }
            >
              Pedir {elegidos.length === 1 ? "este producto" : `estos ${elegidos.length} productos`}
            </button>
          )}
        </section>
      )}

      {casa && (casa.preferencias.length > 0 || casa.caseros.length > 0) && (
        <section className="apilado apilado--chico" aria-labelledby="h-recuerdo">
          <h2 id="h-recuerdo" className="t-titulo">
            Lo que recordamos de ti
          </h2>
          <ul className="recuerdos">
            {casa.preferencias.slice(0, 4).map((p) => (
              <li key={p.id}>
                <strong>{p.producto}:</strong> {p.preferencia || "sin preferencia"}
              </li>
            ))}
            {casa.caseros.slice(0, 3).map((c) => (
              <li key={c.id}>
                <strong>{c.rubro || "Casero"}:</strong> {c.nombre}
                {c.puesto ? ` (${c.puesto})` : ""}
              </li>
            ))}
          </ul>
          <Link className="enlace" href="/casa/">
            Cambiar lo que recordamos
          </Link>
        </section>
      )}

      {pedidos === null && !error && <Cargando texto="Buscando tus pedidos…" />}

      {pedidos !== null && pedidos.length === 0 && (
        <Vacio titulo="Aún no tienes pedidos">
          <p>Cuéntanos qué necesitas y nosotras vamos al mercado por ti.</p>
        </Vacio>
      )}

      {abiertos.length > 0 && (
        <section className="apilado apilado--chico" aria-labelledby="h-abiertos">
          <h2 id="h-abiertos" className="t-titulo">
            En marcha
          </h2>
          <ul className="filas">
            {abiertos.map((p) => (
              <FilaPedido key={p.id} p={p} />
            ))}
          </ul>
        </section>
      )}

      {anteriores.length > 0 && (
        <section className="apilado apilado--chico" aria-labelledby="h-anteriores">
          <h2 id="h-anteriores" className="t-titulo">
            Anteriores
          </h2>
          <ul className="filas">
            {anteriores.map((p) => (
              <FilaPedido key={p.id} p={p} />
            ))}
          </ul>
        </section>
      )}

      <p className="t-meta">
        ¿Prefieres hablar con nosotras?{" "}
        <a className="enlace" href={enlaceWhatsApp("Hola, necesito ayuda con mi pedido.")} target="_blank" rel="noopener noreferrer">
          Escríbenos por WhatsApp
        </a>
      </p>
    </div>
  );
}
