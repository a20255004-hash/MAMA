import { enlaceWhatsApp } from "@illari/ui";
import { LLEGAMOS } from "@/lib/textos";

/** Dónde llegamos: a toda Tacna o en el Mercado Grau. Dos mosaicos grandes con una palabra enorme de fondo. */
export function Llegamos() {
  return (
    <section id="llegamos" className="llegamos" data-guia="llegamos">
      <div className="llegamos__cabeza">
        <p className="etiqueta-seccion">Dónde llegamos</p>
        <h2 className="titulo-2">{LLEGAMOS.titulo}</h2>
      </div>
      <div className="llegamos__mosaicos">
        {LLEGAMOS.opciones.map((o, i) => (
          <article key={o.titulo} className="mosaico" data-inclina data-revela style={{ ["--i" as string]: i }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="mosaico__foto"
              src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/fotos/${i === 0 ? "bolsa" : "grau"}.webp`}
              alt={
                i === 0
                  ? "Una compradora lleva su bolsa de rafia a cuadros por el mercado"
                  : "Entrada del Centro Comercial Grau, Mercado Mayorista Grau, en Tacna"
              }
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
            />
            <h3>{o.titulo}</h3>
            <p>{o.texto}</p>
          </article>
        ))}
      </div>
      <p className="llegamos__nota" data-revela>
        {LLEGAMOS.nota}{" "}
        <a href={enlaceWhatsApp("Hola, vivo en otra ciudad y me gustaría que Illari llegue a mi zona.")} target="_blank" rel="noopener noreferrer">
          Escríbenos
        </a>
        .
      </p>
    </section>
  );
}
