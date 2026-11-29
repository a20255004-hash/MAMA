import { enlaceWhatsApp } from "@illari/ui";
import { SUMATE } from "@/lib/textos";

/** Súmate: una invitación a ser parte de Illari, como cliente o como parte del equipo. */
export function Sumate() {
  return (
    <section id="sumate" className="sumate" data-guia="sumate">
      <div className="sumate__cabeza">
        <p className="etiqueta-seccion">Únete</p>
        <h2 className="titulo-2">{SUMATE.titulo}</h2>
        <p className="bajada">{SUMATE.texto}</p>
      </div>
      <div className="sumate__tarjetas">
        <article className="sumate__tarjeta sumate__tarjeta--cliente" data-inclina data-revela>
          <h3>{SUMATE.cliente.titulo}</h3>
          <p>{SUMATE.cliente.texto}</p>
          <a className="boton boton--accion boton--grande" href="#pedir">
            Hacer mi primera compra
          </a>
        </article>
        <article className="sumate__tarjeta" data-inclina data-revela style={{ ["--i" as string]: 1 }}>
          <h3>{SUMATE.equipo.titulo}</h3>
          <p>{SUMATE.equipo.texto}</p>
          <a
            className="boton boton--borde boton--grande"
            href={enlaceWhatsApp("Hola, me gustaría sumarme al equipo de Illari.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            Escribirles por WhatsApp
          </a>
        </article>
      </div>
    </section>
  );
}
