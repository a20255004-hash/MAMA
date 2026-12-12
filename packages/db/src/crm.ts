import { clienteConSesion, ok } from "./cliente";
import type { Direccion, EstadoPedido, Hogar, Modalidad, Recepcion } from "./tipos";
import type {
  ClienteCrm,
  EtiquetaHogar,
  FichaCliente,
  NotaHogar,
  PedidoDeCliente,
  ProductoFrecuente,
  SegmentoCliente,
} from "./tipos-extra";

/**
 * Clientes (CRM) de Illari Central. Todo se calcula con lo que el negocio ya registra:
 * pedidos, productos y caja. No hay datos inventados ni puntajes opacos.
 */

/** Estados en los que un pedido ya se entregó. */
export const TERMINADOS_DEL_PEDIDO: EstadoPedido[] = ["entregado", "cerrado"];
const EN_MARCHA: EstadoPedido[] = ["solicitado", "cotizado", "aprobado", "en_compra", "liquidado", "en_entrega"];

/** Días sin pedir a partir de los cuales alguien pasa a "Por reactivar". */
export const DIAS_PARA_REACTIVAR = 45;
/** Pedidos terminados que hacen "frecuente" a un cliente. */
export const PEDIDOS_PARA_FRECUENTE = 3;

export const NOMBRE_SEGMENTO: Record<SegmentoCliente, string> = {
  nuevo: "Por estrenar",
  regular: "Regular",
  frecuente: "Frecuente",
  dormido: "Por reactivar",
};

export const REGLA_SEGMENTO: Record<SegmentoCliente, string> = {
  nuevo: "Todavía no tiene ningún pedido terminado.",
  regular: `Ya compró, pero tiene menos de ${PEDIDOS_PARA_FRECUENTE} pedidos terminados.`,
  frecuente: `Tiene ${PEDIDOS_PARA_FRECUENTE} o más pedidos terminados y pidió en los últimos ${DIAS_PARA_REACTIVAR} días.`,
  dormido: `Ya compró y lleva más de ${DIAS_PARA_REACTIVAR} días sin pedir.`,
};

const DIA = 86_400_000;

export function diasDesde(iso: string | null, ahora = Date.now()): number | null {
  if (!iso) return null;
  return Math.max(0, Math.floor((ahora - new Date(iso).getTime()) / DIA));
}

export function segmentoDe(terminados: number, ultimoPedido: string | null, ahora = Date.now()): SegmentoCliente {
  if (terminados === 0) return "nuevo";
  const dias = diasDesde(ultimoPedido, ahora);
  if (dias !== null && dias > DIAS_PARA_REACTIVAR) return "dormido";
  return terminados >= PEDIDOS_PARA_FRECUENTE ? "frecuente" : "regular";
}

type FilaPedido = { id: string; hogar_id: string; estado: EstadoPedido; creado_en: string };

/** Todos los hogares de la ciudad con sus números. Solo la administración puede leerlos (seguridad por filas). */
export async function clientesCrm(): Promise<ClienteCrm[]> {
  const sb = clienteConSesion();
  const [h, p, m, e] = await Promise.all([
    sb.from("hogares").select("*").order("creado_en", { ascending: false }).limit(1000),
    sb.from("pedidos").select("id, hogar_id, estado, creado_en").neq("estado", "cancelado").limit(5000),
    sb.from("movimientos").select("pedido_id, monto").in("tipo", ["ingreso_servicio", "ingreso_delivery"]).limit(5000),
    sb.from("etiquetas_hogar").select("hogar_id, etiqueta").order("etiqueta").limit(5000),
  ]);
  const hogares = ok(h) as Hogar[];
  const pedidos = ok(p) as FilaPedido[];
  const ingresos = ok(m) as { pedido_id: string | null; monto: number | string }[];
  const etiquetas = ok(e) as { hogar_id: string; etiqueta: string }[];

  const hogarDePedido = new Map(pedidos.map((x) => [x.id, x.hogar_id]));
  const ingresoPorHogar = new Map<string, number>();
  for (const mov of ingresos) {
    const hogarId = mov.pedido_id ? hogarDePedido.get(mov.pedido_id) : undefined;
    if (hogarId) ingresoPorHogar.set(hogarId, (ingresoPorHogar.get(hogarId) ?? 0) + Number(mov.monto));
  }
  const pedidosPorHogar = new Map<string, FilaPedido[]>();
  for (const x of pedidos) pedidosPorHogar.set(x.hogar_id, [...(pedidosPorHogar.get(x.hogar_id) ?? []), x]);
  const etiquetasPorHogar = new Map<string, string[]>();
  for (const x of etiquetas) etiquetasPorHogar.set(x.hogar_id, [...(etiquetasPorHogar.get(x.hogar_id) ?? []), x.etiqueta]);

  const ahora = Date.now();
  return hogares.map((hogar) => {
    const suyos = pedidosPorHogar.get(hogar.id) ?? [];
    const terminados = suyos.filter((x) => TERMINADOS_DEL_PEDIDO.includes(x.estado)).length;
    const enMarcha = suyos.filter((x) => EN_MARCHA.includes(x.estado)).length;
    const ultimoPedido = suyos.map((x) => x.creado_en).sort().at(-1) ?? null;
    return {
      hogar,
      etiquetas: etiquetasPorHogar.get(hogar.id) ?? [],
      pedidos: suyos.length,
      terminados,
      enMarcha,
      ultimoPedido,
      ingreso: ingresoPorHogar.get(hogar.id) ?? 0,
      segmento: segmentoDe(terminados, ultimoPedido, ahora),
    };
  });
}

/** Todo lo que se sabe de un cliente, en una sola lectura. */
export async function fichaCliente(hogarId: string): Promise<FichaCliente | null> {
  const sb = clienteConSesion();
  const [h, d, e, n, p] = await Promise.all([
    sb.from("hogares").select("*").eq("id", hogarId).maybeSingle(),
    sb.from("direcciones").select("*").eq("hogar_id", hogarId).order("creado_en"),
    sb.from("etiquetas_hogar").select("*").eq("hogar_id", hogarId).order("etiqueta"),
    sb.from("notas_hogar").select("*, perfiles(nombre)").eq("hogar_id", hogarId).order("creado_en", { ascending: false }),
    sb
      .from("pedidos")
      .select("id, numero, estado, modalidad, recepcion, creado_en, pedido_items(count)")
      .eq("hogar_id", hogarId)
      .order("creado_en", { ascending: false }),
  ]);
  const hogar = ok(h) as Hogar | null;
  if (!hogar) return null;

  const pedidosBrutos = ok(p) as unknown as {
    id: string;
    numero: number;
    estado: EstadoPedido;
    modalidad: Modalidad;
    recepcion: Recepcion;
    creado_en: string;
    pedido_items: { count: number }[];
  }[];
  const pedidos: PedidoDeCliente[] = pedidosBrutos.map((x) => ({
    id: x.id,
    numero: x.numero,
    estado: x.estado,
    modalidad: x.modalidad,
    recepcion: x.recepcion,
    creado_en: x.creado_en,
    productos: x.pedido_items[0]?.count ?? 0,
  }));

  const ids = pedidos.filter((x) => x.estado !== "cancelado").map((x) => x.id);
  let frecuentes: ProductoFrecuente[] = [];
  let ingreso = 0;
  if (ids.length > 0) {
    const [it, mv] = await Promise.all([
      sb
        .from("pedido_items")
        .select("pedido_id, descripcion, unidad, preferencia, pedidos!inner(creado_en)")
        .in("pedido_id", ids)
        .limit(2000),
      sb.from("movimientos").select("monto").in("pedido_id", ids).in("tipo", ["ingreso_servicio", "ingreso_delivery"]),
    ]);
    ingreso = (ok(mv) as { monto: number | string }[]).reduce((s, x) => s + Number(x.monto), 0);
    const filas = ok(it) as unknown as {
      pedido_id: string;
      descripcion: string;
      unidad: string;
      preferencia: string;
      pedidos: { creado_en: string };
    }[];
    const porClave = new Map<string, ProductoFrecuente>();
    for (const f of filas.sort((a, b) => b.pedidos.creado_en.localeCompare(a.pedidos.creado_en))) {
      const clave = f.descripcion.trim().toLowerCase();
      const previo = porClave.get(clave);
      if (previo) {
        previo.veces += 1;
        if (!previo.preferencia && f.preferencia) previo.preferencia = f.preferencia;
      } else {
        porClave.set(clave, {
          descripcion: f.descripcion,
          veces: 1,
          unidad: f.unidad,
          preferencia: f.preferencia,
          ultima: f.pedidos.creado_en,
        });
      }
    }
    frecuentes = [...porClave.values()].sort((a, b) => b.veces - a.veces || b.ultima.localeCompare(a.ultima)).slice(0, 12);
  }

  const notas = (ok(n) as unknown as (NotaHogar & { perfiles: { nombre: string } | null })[]).map(({ perfiles, ...nota }) => ({
    ...nota,
    autor: perfiles?.nombre || "Equipo",
  }));

  return {
    hogar,
    direcciones: ok(d) as Direccion[],
    etiquetas: ok(e) as EtiquetaHogar[],
    notas,
    pedidos,
    frecuentes,
    ingreso,
  };
}

export async function agregarEtiqueta(hogarId: string, etiqueta: string): Promise<void> {
  const limpia = etiqueta.trim().replace(/\s+/g, " ").slice(0, 30);
  if (!limpia) throw new Error("Escribe la etiqueta.");
  ok(await clienteConSesion().from("etiquetas_hogar").insert({ hogar_id: hogarId, etiqueta: limpia }).select("id"));
}

export async function quitarEtiqueta(id: string): Promise<void> {
  ok(await clienteConSesion().from("etiquetas_hogar").delete().eq("id", id).select("id"));
}

export async function agregarNotaCliente(hogarId: string, texto: string): Promise<void> {
  const limpio = texto.trim();
  if (!limpio) throw new Error("Escribe la nota.");
  ok(await clienteConSesion().from("notas_hogar").insert({ hogar_id: hogarId, texto: limpio }).select("id"));
}

export async function borrarNotaCliente(id: string): Promise<void> {
  ok(await clienteConSesion().from("notas_hogar").delete().eq("id", id).select("id"));
}
