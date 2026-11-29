import { COMPROMISOS } from "@/lib/textos";

/** Nuestros compromisos: lo que prometemos y cumplimos. Las tarjetas se inclinan suavemente con el puntero. */
export function Compromisos() {
  return (
    <section id="compromisos" className="compromisos" data-guia="compromisos">
      <div className="compromisos__cabeza">
        <p className="etiqueta-seccion">Nuestros compromisos</p>
        <h2 className="titulo-2">Lo que te prometemos, y cumplimos.</h2>
        <p className="bajada">No son frases bonitas: es cómo trabajamos en cada compra.</p>
      </div>
      <ul className="compromisos__lista">
        {COMPROMISOS.map((c, i) => (
          <li key={c.numero} className="compromiso" data-inclina data-revela style={{ ["--i" as string]: i % 3 }}>
            <span className="compromiso__numero" aria-hidden="true">
              {c.numero}
            </span>
            <h3>{c.titulo}</h3>
            <p>{c.texto}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
