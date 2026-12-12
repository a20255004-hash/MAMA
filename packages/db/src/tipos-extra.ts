import type { Direccion, EstadoPedido, Hogar, Modalidad, Recepcion, Sustitucion } from "./tipos";

/** Cómo está cada cliente según sus compras. Las reglas viven en `segmentoDe` (crm.ts). */
export type SegmentoCliente = "nuevo" | "regular" | "frecuente" | "dormido";

export type ClienteCrm = {
  hogar: Hogar;
  etiquetas: string[];
  /** Pedidos que no se cancelaron. */
  pedidos: number;
  /** Pedidos ya entregados o cerrados. */
  terminados: number;
  enMarcha: number;
  ultimoPedido: string | null;
  /** Lo que el servicio le dejó al negocio: servicio + delivery. El dinero de productos no cuenta. */
  ingreso: number;
  segmento: SegmentoCliente;
};

export type EtiquetaHogar = { id: string; hogar_id: string; etiqueta: string };
export type NotaHogar = { id: string; hogar_id: string; autor_id: string | null; texto: string; creado_en: string };

export type PedidoDeCliente = {
  id: string;
  numero: number;
  estado: EstadoPedido;
  modalidad: Modalidad;
  recepcion: Recepcion;
  creado_en: string;
  productos: number;
};

export type ProductoFrecuente = { descripcion: string; veces: number; unidad: string; preferencia: string; ultima: string };

export type FichaCliente = {
  hogar: Hogar;
  direcciones: Direccion[];
  etiquetas: EtiquetaHogar[];
  notas: (NotaHogar & { autor: string })[];
  pedidos: PedidoDeCliente[];
  frecuentes: ProductoFrecuente[];
  ingreso: number;
};

export type EstadoEntrega = "pendiente" | "en_camino" | "entregada" | "fallida";

export type Entrega = {
  id: string;
  pedido_id: string;
  repartidor_id: string | null;
  ventana: string;
  estado: EstadoEntrega;
  entregada_en: string | null;
  nota: string;
};

export type EntregaConPedido = Entrega & {
  pedidos: {
    numero: number;
    estado: EstadoPedido;
    recepcion: Recepcion;
    notas_cliente: string;
    hogares: { nombre: string; celular: string | null } | null;
    direcciones: { direccion: string; referencia: string; zona: string } | null;
  } | null;
  perfiles: { nombre: string } | null;
};

export type PaqueteFila = {
  id: string;
  ciudad_id: string;
  slug: string;
  nombre: string;
  para_quien: string;
  descripcion: string;
  contenido: string[];
  publicado: boolean;
  orden: number;
};

export type CaseroHogar = { id: string; hogar_id: string; rubro: string; nombre: string; puesto: string; nota: string };

export type PreferenciaHogar = {
  id: string;
  hogar_id: string;
  producto: string;
  preferencia: string;
  sustitucion: Sustitucion;
};
