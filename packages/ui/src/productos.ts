/**
 * Cómo se ve cada producto en la app y en el panel: una foto real del puesto por categoría (las del Mercado Grau)
 * y un dibujito por producto. Cuando se puedan subir fotos propias de cada producto, estas quedan de respaldo.
 */

const sinTildes = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/** Foto de cada categoría (archivo en `public/fotos` de la app y del panel). */
const FOTO_POR_CATEGORIA: Record<string, string> = {
  frutas: "frutas",
  verduras: "verduras",
  tuberculos: "papas",
  carnes: "carnes",
  pollo: "pollo",
  huevos: "huevos",
  abarrotes: "abarrotes",
  hierbas: "hierbas",
};

/** Ruta de la foto de una categoría, o `null` si no hay (`base` es el prefijo de la aplicación, p. ej. `/MAMA/central`). */
export function fotoDeCategoria(nombre: string, base = ""): string | null {
  const archivo = FOTO_POR_CATEGORIA[sinTildes(nombre)];
  return archivo ? `${base}/fotos/${archivo}.webp` : null;
}

const EMOJI_CATEGORIA: Record<string, string> = {
  frutas: "🍎",
  verduras: "🥦",
  tuberculos: "🥔",
  carnes: "🥩",
  pollo: "🍗",
  huevos: "🥚",
  abarrotes: "🛒",
  hierbas: "🌿",
};

const EMOJI_PRODUCTO: Record<string, string> = {
  limon: "🍋",
  mandarina: "🍊",
  manzana: "🍎",
  naranja: "🍊",
  palta: "🥑",
  papaya: "🍈",
  platano: "🍌",
  uva: "🍇",
  ajo: "🧄",
  cebolla: "🧅",
  choclo: "🌽",
  lechuga: "🥬",
  pimiento: "🫑",
  tomate: "🍅",
  zanahoria: "🥕",
  zapallo: "🎃",
  camote: "🍠",
  papa: "🥔",
  yuca: "🥔",
  "carne de cerdo": "🍖",
  "carne de res": "🥩",
  "pechuga de pollo": "🍗",
  "pierna de pollo": "🍗",
  "pollo entero": "🍗",
  huevos: "🥚",
  aceite: "🫒",
  arroz: "🍚",
  azucar: "🍬",
  fideos: "🍝",
  lentejas: "🫘",
  culantro: "🌿",
  hierbabuena: "🌱",
  huacatay: "🌿",
  perejil: "🌿",
};

/** Dibujito de un producto; si no lo conocemos, el de su categoría. */
export function emojiDeProducto(producto: string, categoria = ""): string {
  const p = sinTildes(producto);
  const exacto = EMOJI_PRODUCTO[p];
  if (exacto) return exacto;
  const clave = Object.keys(EMOJI_PRODUCTO).find((k) => p.includes(k));
  if (clave) return EMOJI_PRODUCTO[clave] as string;
  return EMOJI_CATEGORIA[sinTildes(categoria)] ?? "🛒";
}
