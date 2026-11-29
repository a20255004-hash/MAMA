import type { Modalidad, Recepcion } from "@illari/db";
import { GUIA_NUEVA } from "./textos";

/**
 * Textos de la página comercial. Tono: cálido, cercano, de tú a tú, como habla
 * una casera de confianza. Aquí no van precios ni condiciones de pago.
 */

export const MODALIDADES: { id: Modalidad; nombre: string; resumen: string; detalle: string }[] = [
  {
    id: "paquete",
    nombre: "Paquetes y combos",
    resumen: "Ya lo pensamos por ti.",
    detalle:
      "Canastas armadas para la semana, para el almuerzo del domingo o para lo que necesites. Le quitas y le pones lo que quieras.",
  },
  {
    id: "lista",
    nombre: "Mi propia lista",
    resumen: "Tú mandas, nosotras compramos.",
    detalle:
      "Escríbenos tu lista tal cual la harías tú: la palta para hoy, el tomate para ensalada, el pollo en presas. Así mismito te lo traemos.",
  },
  {
    id: "delegada",
    nombre: "Compra delegada",
    resumen: "Confía en nuestro ojo.",
    detalle:
      "Cuéntanos para cuántos cocinas y cuánto quieres gastar. Nosotras elegimos lo mejor del día, con el mismo ojo exigente de siempre.",
  },
  {
    id: "caseros",
    nombre: "Mis caseros de confianza",
    resumen: "Vamos donde tus caseros de siempre.",
    detalle:
      "¿Tienes tu casera de las verduras y tu casero del pollo? Dinos quiénes son y vamos donde ellos, de tu parte.",
  },
];

export const RECEPCIONES: { id: Recepcion; nombre: string; detalle: string }[] = [
  { id: "domicilio", nombre: "En mi casa", detalle: "Llegamos a cualquier parte de Tacna." },
  { id: "recojo", nombre: "Lo recojo en el mercado", detalle: "Quedamos en un punto del Mercado Grau." },
];

/** Es una secuencia real, por eso va numerada. */
export const PASOS: { momento: string; titulo: string; texto: string }[] = [
  {
    momento: "Un día antes",
    titulo: "Nos cuentas qué necesitas.",
    texto:
      "Por aquí, por WhatsApp o con una llamada, como te quede más cómodo.",
  },
  {
    momento: "Antes de comprar",
    titulo: "Te pasamos los precios.",
    texto:
      "Preguntamos cómo amaneció el mercado y te enviamos la cotización. Tú decides si seguimos.",
  },
  {
    momento: "De madrugada",
    titulo: "Vamos por lo tuyo.",
    texto:
      "Recorremos los puestos con calma y escogemos lo tuyo. Si algo no hay, hacemos lo que quedamos contigo.",
  },
  {
    momento: "En la mañana",
    titulo: "Llega a tus manos.",
    texto: "Te lo llevamos a casa o lo recoges en el Mercado Grau, como hayamos quedado.",
  },
];

export const CRITERIOS: { titulo: string; texto: string }[] = [
  {
    titulo: "Pieza por pieza",
    texto: "Miramos, tocamos y olemos antes de llevar. Lo que no nos convence, se queda en el puesto.",
  },
  {
    titulo: "Con tus caseros",
    texto: "Si ya tienes los tuyos, vamos donde ellos. Y si no, compramos donde sabemos que es bueno.",
  },
  {
    titulo: "El punto justo",
    texto: "Sabe cuándo la palta está en su punto, qué tomate aguanta la semana y cuándo conviene esperar a mañana.",
  },
];

/** Notas a mano (Caveat): cortas, grandes y siempre con sentido; no se usan en párrafos. */
export const MANO = {
  quien: "Escogido hoy por Illa",
  cierre: "Con cariño, Illa",
} as const;

/** Todo lo que se consigue (cinta de palabras que corre). */
export const CINTA = ["Frutas", "Verduras", "Papas", "Carnes", "Pollo", "Pescados", "Huevos", "Abarrotes", "Hierbas"];

/**
 * "Hoy te traemos…": una palabra con su foto real del Mercado Grau (fotos de la dueña, recortadas con
 * scripts/video/preparar-fotos.mjs). Solo van palabras que tienen foto propia; las demás están en la lista.
 */
export const CINTA_FOTOS: { palabra: string; archivo: string; alt: string }[] = [
  { palabra: "Frutas", archivo: "frutas", alt: "Puesto del Mercado Grau con uvas, mandarinas, guayabas y otras frutas" },
  { palabra: "Verduras", archivo: "verduras", alt: "Pasillo del Mercado Grau con costales de zanahoria, tomates y cebollas" },
  { palabra: "Papas", archivo: "papas", alt: "Costales y montones de papas en un puesto del Mercado Grau" },
  { palabra: "Carnes", archivo: "carnes", alt: "Carnicería del Mercado Grau con cortes de res colgados y sobre el mostrador" },
  { palabra: "Pollo", archivo: "pollo", alt: "Puesto de pollos del Mercado Grau, con los pollos listos sobre el mostrador" },
  { palabra: "Pescados", archivo: "pescados", alt: "Pescados frescos apilados en un puesto del Mercado Grau" },
  { palabra: "Huevos", archivo: "huevos", alt: "Bandejas con huevos de gallina y de codorniz en un puesto del mercado" },
  { palabra: "Abarrotes", archivo: "abarrotes", alt: "Puesto de abarrotes del Mercado Grau con granos, fideos y productos de despensa" },
  { palabra: "Hierbas", archivo: "hierbas", alt: "Hierbas frescas y verduras de hoja en un puesto del Mercado Grau" },
  { palabra: "Mucho más", archivo: "grau", alt: "Entrada del Centro Comercial Grau, Mercado Mayorista Grau, en Tacna" },
];

/**
 * Lo que dice el video "Nuestro propósito", frase por frase. Cada foto entra cada 3,2 s (ver
 * scripts/video/hacer-videos.mjs); la frase aparece cuando la foto ya está casi completa.
 * Si cambias el video, cambia estos tiempos (en segundos).
 */
export const PROPOSITO: { desde: number; hasta: number; texto: string }[] = [
  { desde: 0.4, hasta: 3.4, texto: "Hay madres que se levantan antes de que salga el sol." },
  { desde: 3.6, hasta: 6.6, texto: "Tienen mil cosas por hacer…" },
  { desde: 6.8, hasta: 9.8, texto: "…y aun así quieren lo mejor para su mesa." },
  { desde: 10, hasta: 13, texto: "Por eso nació Illari: para ayudarlas." },
  { desde: 13.2, hasta: 16.2, texto: "Una madre con años de experiencia en el mercado escoge por ti." },
  { desde: 16.4, hasta: 19.4, texto: "Sabe qué llevar y qué dejar." },
  { desde: 19.6, hasta: 22.6, texto: "Bien fresco. De buena duración. Bien escogido." },
  { desde: 22.8, hasta: 99, texto: "Lo mejor de lo mejor para tu mesa." },
];

/**
 * Lo que se suele pedir, por grupo, para "Arma tu lista". Solo nombres de productos: sin precios.
 * `foto` es el archivo de public/fotos; los grupos sin foto propia muestran la inicial.
 */
export const LISTA_GRUPOS: { nombre: string; foto?: string; items: string[] }[] = [
  { nombre: "Frutas", foto: "frutas", items: ["Palta", "Limón", "Naranja", "Plátano", "Manzana", "Uvas", "Mandarina", "Fresas", "Papaya", "Piña"] },
  { nombre: "Verduras", foto: "verduras", items: ["Tomate", "Cebolla", "Zanahoria", "Lechuga", "Choclo", "Zapallo", "Ají", "Ajo", "Vainitas", "Espinaca"] },
  { nombre: "Papas", foto: "papas", items: ["Papa blanca", "Papa amarilla", "Camote", "Yuca", "Olluco"] },
  { nombre: "Carnes", foto: "carnes", items: ["Carne de res", "Carne molida", "Chuleta de cerdo", "Costillas", "Hígado", "Bistec"] },
  { nombre: "Pollo", foto: "pollo", items: ["Pollo entero", "Pechuga", "Piernas", "Alitas", "Menudencia"] },
  { nombre: "Pescados", foto: "pescados", items: ["Bonito", "Pejerrey", "Pescado para ceviche", "Pescado para sudado", "Pescado para frito"] },
  { nombre: "Huevos", foto: "huevos", items: ["Huevos de gallina", "Huevos de codorniz"] },
  { nombre: "Abarrotes", foto: "abarrotes", items: ["Arroz", "Lentejas", "Frijoles", "Fideos", "Azúcar", "Aceite", "Quinua", "Harina", "Avena"] },
  { nombre: "Hierbas", foto: "hierbas", items: ["Culantro", "Perejil", "Hierbabuena", "Huacatay", "Orégano", "Albahaca"] },
];

/** Lo que dice Illa según la parte de la página que se está viendo. */
export const GUIA: Record<string, string> = {
  inicio: "¡Hola! Soy Illa. Yo madrugo para que tú no tengas que hacerlo.",
  formas: "¿No sabes cuál elegir? Tranqui, yo te ayudo.",
  pasos: "Primero te paso los precios y recién ahí decides.",
  quien: "Compro como para mi casa: si no me convence, no lo llevo.",
  pedir: "Cuéntame qué necesitas y te escribo al toque.",
  ...GUIA_NUEVA,
};

/** Ayuda de Illa para elegir la forma de comprar. */
export const AYUDA: { pregunta: string; opciones: { texto: string; modalidad: Modalidad }[] } = {
  pregunta: "¿Cómo te gusta hacer tu mercado?",
  opciones: [
    { texto: "Ya sé exactamente qué quiero", modalidad: "lista" },
    { texto: "Prefiero algo ya armado", modalidad: "paquete" },
    { texto: "Elige tú por mí", modalidad: "delegada" },
    { texto: "Con mis caseros de siempre", modalidad: "caseros" },
  ],
};
