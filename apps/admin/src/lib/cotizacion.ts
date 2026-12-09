/**
 * Cotización lista para entregar al cliente: se descarga como PDF o como Word (.doc).
 * Es un documento privado para esa persona: lleva los precios estimados del día y el total, nunca
 * condiciones de pago (esas se coordinan directamente con el cliente).
 */

export type FilaCotizacion = {
  descripcion: string;
  cantidad: number;
  unidad: string;
  precio: number | null;
  nota: string;
};

export type DatosCotizacion = {
  numero: number;
  version: number | null;
  fecha: string;
  cliente: string;
  celular: string | null;
  modalidad: string;
  recepcion: string;
  filas: FilaCotizacion[];
  servicio: number;
  delivery: number;
  tolerancia: number;
};

const MARRON = [20, 57, 43] as const; // verde profundo: solo para texto
const NARANJA = [199, 64, 12] as const;

const dinero = (n: number) => `S/ ${n.toFixed(2)}`;
const cant = (n: number) => (Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2))));
const subtotal = (f: FilaCotizacion) => (f.precio === null ? 0 : f.precio * f.cantidad);

export function totalesDe(d: DatosCotizacion) {
  const productos = d.filas.reduce((s, f) => s + subtotal(f), 0);
  return { productos, total: productos + d.servicio + d.delivery };
}

function nombreDeArchivo(d: DatosCotizacion, ext: string): string {
  return `Cotizacion-Illari-${d.numero}${d.version ? `-v${d.version}` : ""}.${ext}`;
}

const NOTAS = [
  "Los precios son estimados, con los del día. Al comprar se liquida con los precios reales del mercado.",
  "Nunca cambiamos un producto sin tu autorización: si falta algo, te consultamos.",
  "Coordinamos contigo la forma de pago y la entrega.",
];

/** Descarga la cotización como PDF (se arma en el navegador; no sale ningún dato de tu computadora). */
export async function descargarPdf(d: DatosCotizacion): Promise<void> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const ancho = 210;
  const margen = 16;
  const derecha = ancho - margen;
  let y = 20;

  const texto = (t: string | string[], x: number, yy: number, opciones?: { align?: "left" | "right" | "center"; maxWidth?: number }) =>
    doc.text(t, x, yy, opciones);

  // Cabecera
  doc.setFont("helvetica", "bold");
  doc.setFontSize(26);
  doc.setTextColor(...NARANJA);
  texto("illari", margen, y);
  doc.setFontSize(10);
  doc.setTextColor(...MARRON);
  doc.setFont("helvetica", "normal");
  texto("Duerme un ratito más. Hoy vamos al mercado por ti.", margen, y + 6);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  texto("Cotización estimada", derecha, y, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  texto(`Pedido #${d.numero}${d.version ? ` · versión ${d.version}` : ""}`, derecha, y + 6, { align: "right" });
  texto(d.fecha, derecha, y + 11, { align: "right" });

  y += 22;
  doc.setDrawColor(230, 220, 200);
  doc.line(margen, y, derecha, y);
  y += 8;

  // Cliente
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  texto(d.cliente || "Cliente", margen, y);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  y += 5;
  const linea = [d.celular ? `Celular ${d.celular}` : "", d.modalidad, d.recepcion].filter(Boolean).join("  ·  ");
  texto(linea, margen, y);
  y += 10;

  // Tabla
  const colCant = 112;
  const colPrecio = 150;
  const encabezado = () => {
    doc.setFillColor(248, 240, 222);
    doc.rect(margen, y - 5, derecha - margen, 8, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    texto("Producto", margen + 2, y);
    texto("Cantidad", colCant, y);
    texto("Precio c/u", colPrecio, y, { align: "right" });
    texto("Subtotal", derecha - 2, y, { align: "right" });
    doc.setFont("helvetica", "normal");
    y += 8;
  };
  encabezado();

  doc.setFontSize(10);
  for (const f of d.filas) {
    const nombre = doc.splitTextToSize(f.descripcion, colCant - margen - 6) as string[];
    const detalle = f.nota ? (doc.splitTextToSize(f.nota, colCant - margen - 6) as string[]) : [];
    const alto = nombre.length * 4.6 + detalle.length * 3.8 + 3;
    if (y + alto > 270) {
      doc.addPage();
      y = 20;
      encabezado();
    }
    doc.setTextColor(...MARRON);
    doc.setFontSize(10);
    texto(nombre, margen + 2, y);
    texto(`${cant(f.cantidad)} ${f.unidad}`, colCant, y);
    texto(f.precio === null ? "—" : dinero(f.precio), colPrecio, y, { align: "right" });
    texto(f.precio === null ? "—" : dinero(subtotal(f)), derecha - 2, y, { align: "right" });
    if (detalle.length > 0) {
      doc.setFontSize(8.5);
      doc.setTextColor(110, 110, 100);
      texto(detalle, margen + 2, y + nombre.length * 4.6 - 0.6);
    }
    y += alto;
    doc.setDrawColor(238, 230, 214);
    doc.line(margen, y - 2, derecha, y - 2);
  }

  // Totales
  const t = totalesDe(d);
  if (y + 40 > 280) {
    doc.addPage();
    y = 20;
  }
  y += 4;
  doc.setTextColor(...MARRON);
  doc.setFontSize(10);
  const fila = (etiqueta: string, valor: string, fuerte = false) => {
    doc.setFont("helvetica", fuerte ? "bold" : "normal");
    doc.setFontSize(fuerte ? 12 : 10);
    texto(etiqueta, 120, y);
    texto(valor, derecha - 2, y, { align: "right" });
    y += fuerte ? 7 : 5.5;
  };
  fila("Productos (estimado)", dinero(t.productos));
  fila("Servicio de compra", dinero(d.servicio));
  fila("Delivery", dinero(d.delivery));
  doc.setDrawColor(...NARANJA);
  doc.line(120, y - 3, derecha, y - 3);
  y += 1;
  fila("Total estimado", dinero(t.total), true);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(110, 110, 100);
  texto(`El total real puede variar hasta un ${cant(d.tolerancia)} % según los precios del día.`, derecha - 2, y, { align: "right" });
  y += 10;

  // Notas
  doc.setFontSize(9);
  for (const n of NOTAS) {
    const partes = doc.splitTextToSize(`• ${n}`, derecha - margen) as string[];
    texto(partes, margen, y);
    y += partes.length * 4 + 1;
  }

  y = Math.max(y + 6, 276);
  doc.setFontSize(9);
  doc.setTextColor(...NARANJA);
  doc.setFont("helvetica", "bold");
  texto("Gracias por confiarnos tu mercado.", margen, y);

  doc.save(nombreDeArchivo(d, "pdf"));
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Descarga la cotización como documento de Word (.doc), para quien quiera editarla antes de enviarla. */
export function descargarWord(d: DatosCotizacion): void {
  const t = totalesDe(d);
  const filas = d.filas
    .map(
      (f) =>
        `<tr><td>${esc(f.descripcion)}${f.nota ? `<br><small style="color:#666">${esc(f.nota)}</small>` : ""}</td>` +
        `<td>${esc(cant(f.cantidad))} ${esc(f.unidad)}</td>` +
        `<td style="text-align:right">${f.precio === null ? "—" : dinero(f.precio)}</td>` +
        `<td style="text-align:right">${f.precio === null ? "—" : dinero(subtotal(f))}</td></tr>`,
    )
    .join("");
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>Cotización Illari #${d.numero}</title>
<style>
body{font-family:Calibri,Arial,sans-serif;color:#14392b;font-size:11pt}
h1{color:#c7400c;font-size:26pt;margin:0}
h2{font-size:15pt;margin:0}
table{border-collapse:collapse;width:100%}
th{background:#f8f0de;text-align:left;padding:6px;border-bottom:1px solid #e6dcc8}
td{padding:6px;border-bottom:1px solid #eee6d6;vertical-align:top}
.tot td{border:0;padding:3px 6px}
</style></head>
<body>
<h1>illari</h1>
<p style="margin:0">Duerme un ratito más. Hoy vamos al mercado por ti.</p>
<h2 style="margin-top:14pt">Cotización estimada</h2>
<p>Pedido #${d.numero}${d.version ? ` · versión ${d.version}` : ""} · ${esc(d.fecha)}</p>
<p><b>${esc(d.cliente || "Cliente")}</b><br>${esc([d.celular ? `Celular ${d.celular}` : "", d.modalidad, d.recepcion].filter(Boolean).join(" · "))}</p>
<table><tr><th>Producto</th><th>Cantidad</th><th style="text-align:right">Precio c/u</th><th style="text-align:right">Subtotal</th></tr>${filas}</table>
<table class="tot" style="width:55%;margin-left:45%;margin-top:10pt">
<tr><td>Productos (estimado)</td><td style="text-align:right">${dinero(t.productos)}</td></tr>
<tr><td>Servicio de compra</td><td style="text-align:right">${dinero(d.servicio)}</td></tr>
<tr><td>Delivery</td><td style="text-align:right">${dinero(d.delivery)}</td></tr>
<tr><td><b>Total estimado</b></td><td style="text-align:right"><b>${dinero(t.total)}</b></td></tr>
</table>
<p style="font-size:9pt;color:#666;text-align:right">El total real puede variar hasta un ${esc(cant(d.tolerancia))} % según los precios del día.</p>
<ul style="font-size:9pt">${NOTAS.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>
<p style="color:#c7400c"><b>Gracias por confiarnos tu mercado.</b></p>
</body></html>`;
  const blob = new Blob(["﻿", html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreDeArchivo(d, "doc");
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
