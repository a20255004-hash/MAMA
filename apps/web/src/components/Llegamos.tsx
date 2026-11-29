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
            <span className="mosaico__fondo" aria-hidden="true">
              {i === 0 ? "Tacna" : "Grau"}
            </span>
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
