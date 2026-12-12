"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { Rol } from "@illari/db";
import { Illa, type GestoIlla } from "@illari/ui";

type Paso = {
  titulo: string;
  gesto: GestoIlla;
  roles: Rol[];
  cuerpo: (nombre: string) => ReactNode;
};

const CAMINO = [
  ["Llega la solicitud", "De la web, o la anotas tú con «Anotar pedido»."],
  ["Cotizas", "Pones los precios estimados, tu servicio y el delivery, y se la envías al cliente."],
  ["El cliente aprueba", "Desde su app. Hasta entonces no se compra nada."],
  ["Compras en el mercado", "Y anotas lo que costó de verdad cada cosa."],
  ["Cierras cuentas", "Lo real contra lo estimado: se ve cuánto sobra o falta."],
  ["Entregas", "A domicilio, o el cliente recoge en el Mercado Grau."],
  ["Cierras el pedido", "Y queda guardado en la memoria de esa casa."],
] as const;

const PASOS: Paso[] = [
  {
    titulo: "Bienvenida a Illari Central",
    gesto: "saluda",
    roles: ["administrador", "compradora", "repartidor"],
    cuerpo: (nombre) => (
      <>
        <p>
          ¡Hola{nombre ? `, ${nombre}` : ""}! Soy Illa. Esto es <strong>Illari Central</strong>: el lugar donde anotan, siguen y
          cuidan cada compra de sus clientes.
        </p>
        <p>Te cuento cómo funciona en un ratito, sin apuro. Y puedes volver a esta guía cuando quieras.</p>
      </>
    ),
  },
  {
    titulo: "El camino de un pedido",
    gesto: "canasta",
    roles: ["administrador"],
    cuerpo: () => (
      <>
        <p>Todo pedido hace el mismo recorrido. Si lo tienes en la cabeza, el resto es fácil:</p>
        <ol className="guia__camino">
          {CAMINO.map(([t, d]) => (
            <li key={t}>
              <strong>{t}.</strong> {d}
            </li>
          ))}
        </ol>
      </>
    ),
  },
  {
    titulo: "Hoy: por dónde empezar",
    gesto: "saluda",
    roles: ["administrador"],
    cuerpo: () => (
      <p>
        Cada mañana empieza en <strong>Hoy</strong>: ahí están las solicitudes nuevas que llegaron de la web y los pedidos que
        están en marcha. Lo que necesita tu atención sale primero. Con <strong>«Anotar pedido»</strong> puedes apuntar uno que te
        llegó por WhatsApp o por teléfono.
      </p>
    ),
  },
  {
    titulo: "Pedidos y cotizaciones",
    gesto: "canasta",
    roles: ["administrador"],
    cuerpo: () => (
      <>
        <p>
          En <strong>Pedidos</strong> están todos juntos. Al abrir uno ves su lista de productos y la parte de{" "}
          <strong>Cotizar</strong>.
        </p>
        <p>
          <strong>Cotizar</strong> es decirle al cliente cuánto costará <em>antes</em> de comprar. Con{" "}
          <strong>«Enviar cotización al cliente»</strong> la ve en su app y la aprueba. Si prefieres mandársela por WhatsApp, bájala
          en <strong>PDF</strong> o en <strong>Word</strong>: sale ordenada y con el logo.
        </p>
      </>
    ),
  },
  {
    titulo: "Comprar: tu modo mercado",
    gesto: "canasta",
    roles: ["administrador", "compradora"],
    cuerpo: () => (
      <p>
        <strong>Comprar</strong> está pensado para el celular y para ir de pie entre los puestos: marcas cada producto como
        comprado, anotas el precio real y, si no hay algo, sigues la regla que dejó el cliente (cambiar por similar, consultarle u
        omitir). Nunca se cambia un producto sin su permiso.
      </p>
    ),
  },
  {
    titulo: "Entregas",
    gesto: "saluda",
    roles: ["administrador", "repartidor"],
    cuerpo: () => (
      <p>
        En <strong>Entregas</strong> se ve quién lleva cada pedido y a qué hora. Desde su celular, quien reparte toca{" "}
        <strong>«Salí»</strong> y <strong>«Entregado»</strong>, y el pedido se actualiza solo.
      </p>
    ),
  },
  {
    titulo: "Caja: dos cuentas separadas",
    gesto: "saluda",
    roles: ["administrador"],
    cuerpo: () => (
      <>
        <p>
          La <strong>Caja</strong> separa dos cosas que no se mezclan: el <strong>dinero de los productos</strong> (es de los
          clientes, solo pasa por ustedes) y <strong>lo que gana Illari</strong>: el servicio y el delivery.
        </p>
        <p>Así siempre sabes cuánto es tuyo de verdad.</p>
      </>
    ),
  },
  {
    titulo: "Catálogo, paquetes, reclamos y equipo",
    gesto: "canasta",
    roles: ["administrador"],
    cuerpo: () => (
      <ul className="guia__lista">
        <li>
          <strong>Clientes:</strong> cada casa con sus pedidos, lo que más pide y tus notas. Sirve para saber a quién
          escribirle de nuevo.
        </li>
        <li>
          <strong>Catálogo:</strong> los productos con su foto, para elegir rápido.
        </li>
        <li>
          <strong>Paquetes:</strong> combos que se muestran en la web y en la app.
        </li>
        <li>
          <strong>Reclamos:</strong> el Libro de Reclamaciones, con su plazo de 15 días hábiles.
        </li>
        <li>
          <strong>Equipo:</strong> aquí le das su rol a tu mamá, a las compradoras y a quien reparte.
        </li>
      </ul>
    ),
  },
  {
    titulo: "Listo, ¡a trabajar!",
    gesto: "celebra",
    roles: ["administrador", "compradora", "repartidor"],
    cuerpo: () => (
      <>
        <p>No tienes que acordarte de todo: cada pantalla trae su ayuda en palabras sencillas.</p>
        <p>
          Si te pierdes, abajo a la izquierda está el botón <strong>«Ver la guía»</strong>. Aquí estaré. ¡Mucho éxito hoy!
        </p>
      </>
    ),
  },
];

const clave = (id: string) => `illari:central:guia:v1:${id}`;

/**
 * Guía de bienvenida de Illari Central: Illa explica el panel paso a paso, con palabras sencillas y según el rol
 * de la persona. Se abre sola la primera vez y siempre se puede volver a abrir con «Ver la guía».
 */
export function GuiaDeBienvenida({ perfilId, nombre, rol, abrir, alCerrar }: { perfilId: string; nombre: string; rol: Rol; abrir: boolean; alCerrar: () => void }) {
  const pasos = PASOS.filter((p) => p.roles.includes(rol));
  const [i, setI] = useState(0);
  const boton = useRef<HTMLButtonElement>(null);
  const caja = useRef<HTMLDivElement>(null);
  const primero = nombre.split(" ")[0] ?? "";

  const cerrar = useCallback(() => {
    try {
      localStorage.setItem(clave(perfilId), "1");
    } catch {
      /* sin almacenamiento: la guía volverá a salir, nada grave */
    }
    alCerrar();
  }, [perfilId, alCerrar]);

  useEffect(() => {
    if (!abrir) return;
    setI(0);
    const antes = document.activeElement as HTMLElement | null;
    boton.current?.focus({ preventScroll: true });
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") return cerrar();
      if (e.key !== "Tab" || !caja.current) return;
      const f = Array.from(caja.current.querySelectorAll<HTMLElement>("button:not([disabled])"));
      if (f.length === 0) return;
      const primera = f[0] as HTMLElement;
      const ultima = f[f.length - 1] as HTMLElement;
      if (e.shiftKey && document.activeElement === primera) {
        e.preventDefault();
        ultima.focus();
      } else if (!e.shiftKey && document.activeElement === ultima) {
        e.preventDefault();
        primera.focus();
      }
    };
    window.addEventListener("keydown", alTeclear);
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", alTeclear);
      html.style.overflow = overflow;
      antes?.focus?.({ preventScroll: true });
    };
  }, [abrir, cerrar]);

  if (!abrir) return null;
  const paso = pasos[i];
  if (!paso) return null;
  const ultimo = i === pasos.length - 1;

  return (
    <div className="guia-fondo" role="presentation">
      <div ref={caja} className="guia" role="dialog" aria-modal="true" aria-labelledby="guia-titulo">
        <div className="guia__illa" aria-hidden="true">
          <Illa gesto={paso.gesto} />
        </div>
        <div className="guia__cuerpo">
          <p className="guia__contador">
            Paso {i + 1} de {pasos.length}
          </p>
          <h2 id="guia-titulo" className="guia__titulo">
            {paso.titulo}
          </h2>
          <div className="guia__texto" aria-live="polite">
            {paso.cuerpo(primero)}
          </div>

          <ol className="guia__puntos" aria-label="Pasos de la guía">
            {pasos.map((p, k) => (
              <li key={p.titulo}>
                <button type="button" aria-label={`Ir al paso ${k + 1}: ${p.titulo}`} aria-current={k === i || undefined} onClick={() => setI(k)} />
              </li>
            ))}
          </ol>

          <div className="guia__acciones">
            {i > 0 ? (
              <button type="button" className="boton boton--borde" onClick={() => setI(i - 1)}>
                Atrás
              </button>
            ) : (
              <button type="button" className="enlace" onClick={cerrar}>
                Ahora no
              </button>
            )}
            <button ref={boton} type="button" className="boton boton--accion" onClick={() => (ultimo ? cerrar() : setI(i + 1))}>
              {ultimo ? "¡Entendido!" : i === 0 ? "Empezar" : "Siguiente"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** ¿Ya vio esta persona la guía? */
export function guiaVista(perfilId: string): boolean {
  try {
    return localStorage.getItem(clave(perfilId)) === "1";
  } catch {
    return true;
  }
}
