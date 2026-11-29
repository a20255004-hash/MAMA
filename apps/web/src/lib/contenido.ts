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
      "Cuéntanos para cuántos cocinas y cuánto quieres gastar. Escogemos lo mejor del día, como lo haríamos para nuestra casa.",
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
      "Por aquí, por WhatsApp o con una llamada, como te quede más cómodo. De paso nos dices qué hacemos si algo no hay.",
  },
  {
    momento: "Antes de comprar",
    titulo: "Te pasamos los precios.",
    texto:
      "Preguntamos cómo amaneció el mercado y te enviamos tu cotización. No compramos nada hasta que tú nos digas que sí.",
  },
  {
    momento: "De madrugada",
    titulo: "Vamos por lo tuyo.",
    texto:
      "Recorremos los puestos y escogemos pieza por pieza. Si algo no hay, hacemos lo que quedamos contigo. Nada de sorpresas.",
  },
  {
    momento: "En la mañana",
    titulo: "Llega a tus manos.",
    texto: "Te lo llevamos a tu casa, en cualquier parte de Tacna, o lo recoges en el Mercado Grau. Tú eliges.",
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
    titulo: "Siempre con tu permiso",
    texto: "No cambiamos un producto por otro sin avisarte. Tu compra es tuya; nosotras solo te la traemos.",
  },
];

/** Notas a mano (Caveat): cortas, grandes y siempre con sentido; no se usan en párrafos. */
export const MANO = {
  quien: "Escogido hoy por Illa",
  cierre: "Con cariño, Illa",
} as const;

export const CINTA = ["Frutas", "Verduras", "Papas", "Carnes", "Pollo", "Huevos", "Abarrotes", "Hierbas"];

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

/** Lo que se suele pedir, por grupo, para "Arma tu lista". Mismo orden que CINTA. Solo nombres de productos: sin precios. */
export const LISTA_GRUPOS: string[][] = [
  ["Palta", "Limón", "Naranja", "Plátano", "Manzana", "Uvas", "Mandarina", "Fresas", "Papaya", "Piña"],
  ["Tomate", "Cebolla", "Zanahoria", "Lechuga", "Choclo", "Zapallo", "Ají", "Ajo", "Vainitas", "Espinaca"],
  ["Papa blanca", "Papa amarilla", "Camote", "Yuca", "Olluco"],
  ["Carne de res", "Carne molida", "Chuleta de cerdo", "Costillas", "Hígado", "Bistec"],
  ["Pollo entero", "Pechuga", "Piernas", "Alitas", "Menudencia"],
  ["Huevos de gallina", "Huevos de codorniz"],
  ["Arroz", "Lentejas", "Frijoles", "Fideos", "Azúcar", "Aceite", "Quinua", "Harina", "Avena"],
  ["Culantro", "Perejil", "Hierbabuena", "Huacatay", "Orégano", "Albahaca"],
];

/** Una foto real por palabra de la cinta (Pexels, uso libre; ver public/fotos/CREDITOS.txt). Mismo orden que CINTA. */
export const FOTOS_CINTA: { archivo: string; alt: string }[] = [
  { archivo: "frutas", alt: "Puesto de mercado con bandejas de fresas, cerezas, naranjas y otras frutas" },
  { archivo: "verduras", alt: "Cajas de verduras frescas: zanahorias, zapallos, choclos y hojas verdes" },
  { archivo: "papas", alt: "Montón de papas de piel rojiza recién sacadas" },
  { archivo: "carnes", alt: "Carnicero en su puesto con cortes de res colgados" },
  { archivo: "pollo", alt: "Pollos colgados en un puesto de mercado" },
  { archivo: "huevos", alt: "Bandejas apiladas de huevos de cáscara marrón" },
  { archivo: "abarrotes", alt: "Sacos abiertos de menestras, lentejas y granos de colores" },
  { archivo: "hierbas", alt: "Manojos de perejil fresco atados con pita" },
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
