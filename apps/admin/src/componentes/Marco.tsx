"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { NOMBRE_ROL, type Rol } from "@illari/db";
import { Illa, Logo, MARCA } from "@illari/ui";
import { GuiaDeBienvenida, guiaVista } from "./Guia";
import { useSesion } from "./Sesion";

type Enlace = { href: string; texto: string; ayuda: string; roles: Rol[] };

/** Cada sección lleva una frase corta que dice para qué sirve (se ve en la barra lateral). */
const ENLACES: Enlace[] = [
  { href: "/", texto: "Hoy", ayuda: "Lo nuevo y lo que está en marcha", roles: ["administrador"] },
  { href: "/pedidos/", texto: "Pedidos", ayuda: "Todos los pedidos y sus cotizaciones", roles: ["administrador"] },
  { href: "/clientes/", texto: "Clientes", ayuda: "Quién compra, qué pide y cómo cuidarle", roles: ["administrador"] },
  { href: "/comprar/", texto: "Comprar", ayuda: "Modo mercado, para el celular", roles: ["administrador", "compradora"] },
  { href: "/entregas/", texto: "Entregas", ayuda: "Quién lleva qué, y cuándo", roles: ["administrador", "repartidor"] },
  { href: "/caja/", texto: "Caja", ayuda: "Lo que es de clientes y lo que ganas", roles: ["administrador"] },
  { href: "/paquetes/", texto: "Paquetes", ayuda: "Combos para la web y la app", roles: ["administrador"] },
  { href: "/reclamos/", texto: "Reclamos", ayuda: "Libro de Reclamaciones", roles: ["administrador"] },
  { href: "/equipo/", texto: "Equipo", ayuda: "Quién entra y con qué rol", roles: ["administrador"] },
  { href: "/catalogo/", texto: "Catálogo", ayuda: "Productos con su foto", roles: ["administrador"] },
];

/** Barra lateral en pantallas grandes; en el celular, una franja de pestañas arriba. */
export function Marco({ children }: { children: ReactNode }) {
  const { perfil, cerrarSesion } = useSesion();
  const ruta = usePathname() ?? "/";
  const visibles = ENLACES.filter((e) => e.roles.includes(perfil.rol));
  const activo = (href: string) => (href === "/" ? ruta === "/" : ruta.startsWith(href.replace(/\/$/, "")));
  const [guia, setGuia] = useState(false);

  // La primera vez que entra una persona, la guía se abre sola.
  useEffect(() => {
    if (!guiaVista(perfil.id)) setGuia(true);
  }, [perfil.id]);
  const cerrarGuia = useCallback(() => setGuia(false), []);

  return (
    <div className="central">
      <aside className="central__lado">
        <div className="central__marca">
          <Link href={visibles[0]?.href ?? "/"} aria-label={`${MARCA.nombrePanel}, inicio`}>
            <Logo />
          </Link>
          <span className="central__sello">Central</span>
        </div>

        <nav className="central__nav" aria-label="Secciones">
          {visibles.map((e) => (
            <Link key={e.href} href={e.href} aria-current={activo(e.href) ? "page" : undefined}>
              <span>{e.texto}</span>
              <small className="central__nav-ayuda">{e.ayuda}</small>
            </Link>
          ))}
          <button type="button" className="central__guia-pestana" onClick={() => setGuia(true)}>
            Guía
          </button>
        </nav>

        <div className="central__guia">
          <div className="central__guia-illa" aria-hidden="true">
            <Illa gesto="saluda" />
          </div>
          <p className="t-meta">¿Algo no se entiende? Te lo explico paso a paso.</p>
          <button type="button" className="boton boton--suave boton--chico" onClick={() => setGuia(true)}>
            Ver la guía
          </button>
        </div>

        <div className="central__yo">
          <p className="central__nombre">{perfil.nombre || "Equipo"}</p>
          <p className="t-meta">{NOMBRE_ROL[perfil.rol]}</p>
          <button type="button" className="enlace" onClick={() => void cerrarSesion()}>
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="central__contenido" id="contenido">
        {children}
      </main>

      <GuiaDeBienvenida perfilId={perfil.id} nombre={perfil.nombre} rol={perfil.rol} abrir={guia} alCerrar={cerrarGuia} />
    </div>
  );
}
