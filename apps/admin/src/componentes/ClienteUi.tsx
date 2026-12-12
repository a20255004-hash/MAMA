import { diasDesde, NOMBRE_SEGMENTO, REGLA_SEGMENTO, type SegmentoCliente } from "@illari/db";

/** "Hoy", "Ayer", "Hace 12 días", "Hace 3 meses". */
export function hace(iso: string | null): string {
  const d = diasDesde(iso);
  if (d === null) return "Aún no pidió";
  if (d === 0) return "Hoy";
  if (d === 1) return "Ayer";
  if (d < 60) return `Hace ${d} días`;
  return `Hace ${Math.floor(d / 30)} meses`;
}

/** La etiqueta de color de cada segmento; la regla que la define se ve al pasar el cursor. */
export function PildoraSegmento({ segmento }: { segmento: SegmentoCliente }) {
  return (
    <span className={`seg seg--${segmento}`} title={REGLA_SEGMENTO[segmento]}>
      {NOMBRE_SEGMENTO[segmento]}
    </span>
  );
}
