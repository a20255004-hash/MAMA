# Illari — contexto del proyecto

Servicio de compras por encargo en el **Mercado Grau de Tacna**. El cliente delega su compra a una compradora de confianza que conoce el mercado y elige como para su propia casa. No es un delivery ni un supermercado en línea: es una compra personalizada basada en confianza, calidad y comodidad.

"Illari" ("amanecer" en quechua) es el nombre de la marca, **aprobado por la dueña**. El personaje guía se llama Illa. Antes de registrar la marca hay que consultarla en INDECOPI (hay otras empresas llamadas Illari en rubros distintos).

WhatsApp del negocio: 51 916 973 788 (está en `packages/ui/src/marca.ts`).

**Marca decidida por la dueña:** nombre Illari · lema "Duerme un ratito más. Hoy vamos al mercado por ti." · logo "la i-sol" · colores Huerta · panel interno "Illari Central" · app de clientes simplemente "Illari". letras Fredoka (títulos) y Figtree (texto) con toque a mano en Caveat.

## Negocio

- **Quién compra:** al inicio, la mamá de la dueña. Su criterio es la propuesta de valor. Después se incorporan compradoras y repartidores, y luego otras ciudades.
- **Qué se compra:** todo lo que hay en el Mercado Grau (frutas, verduras, tubérculos, carnes, pollo, huevos, abarrotes). El negocio no almacena ni gestiona productos: compra y entrega.
- **Modalidades:** paquetes y combos · mi propia lista · compra delegada · mis caseros de confianza.
- **Recepción:** entrega a domicilio (toda la ciudad de Tacna, movilidad propia) o recojo coordinado en el Mercado Grau.
- **Flujo:** solicitud → coordinación por WhatsApp o llamada → cotización estimada → aprobación → adelanto → compra → liquidación con precios reales → entrega o recojo → cierre.
- **Sustituciones:** nunca se cambia un producto sin autorización previa del cliente (regla por producto: reemplazar por similar, consultar u omitir).

## Reglas que no se rompen

1. **La web comercial no publica condiciones de pago, adelantos ni precios internos.** Eso se coordina directamente con el cliente y vive solo en el panel.
2. **Cotizaciones, adelantos y liquidaciones son lógica de administración.** El cliente ve en su app solo sus propios importes.
3. **El dinero de productos del cliente no es ingreso.** Se registra como fondos de terceros. Ingreso = servicio + delivery. Ganancia = ingreso − costos operativos.
4. **Nada de funciones aparentes.** Todo botón, formulario o gráfico funciona y persiste datos reales.
5. **No inventar datos comerciales** (precios, teléfonos, direcciones, testimonios, cifras) ni integraciones. Lo que falte se deja configurable y se avisa.
6. **El módulo de compras debe ser muy fácil de usar** para una persona no técnica, de pie en el mercado, con el celular.
7. **Toda tabla operativa lleva `ciudad_id`** (y `mercado_id` cuando aplique). Roles previstos: cliente, compradora, repartidor, administrador.
8. **El diseño premium va desde la primera pantalla.** No se construyen interfaces genéricas para "embellecer después".
9. **Sin fondos oscuros.** La dueña lo pidió expresamente: todos los fondos son claros en la web, la app y el panel. El verde profundo es solo para texto.
10. **Se publica en GitHub Pages, no en Vercel.** El sitio es estático: no hay código de servidor (ni server actions ni rutas API).

## Arquitectura

Monorepo con npm workspaces. Un solo producto, tres aplicaciones sobre la misma base de datos y el mismo sistema de diseño.

```
apps/web        Página comercial (Next.js, App Router)      ← fase 1
apps/app        App de clientes (Illari)                    ← primera versión hecha
apps/admin      Illari Central, panel interno               ← primera versión hecho
packages/ui     Tokens, marca, personaje, ilustraciones
packages/db     Acceso a datos, tipos y validaciones (Supabase)
supabase/       Migraciones SQL y datos semilla
docs/           Documentación solo cuando hace falta
```

- **Stack:** TypeScript, Next.js 15 con exportación estática, React 19, Motion (`motion/react`), Three.js con React Three Fiber, Supabase (Postgres + RLS), CSS propio con tokens (sin Tailwind).
- **Publicación:** GitHub Pages mediante `.github/workflows/pages.yml`, en cada cambio de `main`. Un solo sitio con tres aplicaciones: web en `/MAMA/`, app de clientes en `/MAMA/app/` e Illari Central en `/MAMA/central/` (cada una se compila con su `NEXT_PUBLIC_BASE_PATH`). El repositorio se llama `MAMA` (antes `PROYECTO-LUZMILA`). Dirección pública: https://a20255004-hash.github.io/MAMA/
- **Datos:** las apps nunca hablan con Supabase directamente; pasan por `@illari/db`, que corre en el navegador con la clave publicable (URL y clave por defecto en `packages/db/src/cliente.ts`; son públicas por diseño). Los cambios de esquema van como archivo nuevo en `supabase/migrations/` y se aplican al proyecto Supabase "Illari" (ref `zpkluwhkjdpdyaoyiact`). Lo que cada persona puede ver o hacer lo decide la seguridad por filas y las funciones SQL (`aprobar_cotizacion`, `enviar_cotizacion`, `registrar_compra_item`, `cambiar_estado_pedido`, `cancelar_pedido`, `cambiar_rol`), nunca el código del navegador. La caja separa por restricción de base de datos el dinero de los clientes (`fondos_clientes`) del ingreso del negocio. Roles: cliente, compradora, repartidor, administrador; el rol solo se cambia con `cambiar_rol`.
- **Pausa de Supabase:** el plan gratuito pausa proyectos con poco uso durante 7 días. `.github/workflows/mantener-supabase.yml` lee datos públicos tres veces al día para evitarlo (no lo garantiza; solo el plan Pro). GitHub apaga las tareas programadas tras 60 días sin cambios en el repositorio: se reactivan desde *Actions*.
- **Seguridad:** RLS activo en todas las tablas. En el navegador solo se usa la clave publicable. La clave `service_role` no entra al repositorio.
- **Comandos:** `npm run dev` (web en :3000), `npm run build`, `npm run typecheck`.

## Diseño

Dirección de arte completa en `docs/direccion-de-arte.md`; leerla antes de tocar la interfaz. Resumen:

- La página son escenas fijas que avanzan con el scroll: apertura 3D en tres actos, carrusel horizontal, pasos con número grande. **Estos efectos le gustan a la dueña: no quitarlos.**
- **Illa es una ilustración 2D** (`packages/ui/src/Illa.tsx`), no 3D. Debe verse entera, dulce y sonriente (cara redonda, sonrisa abierta, dos trenzas con lazos) y guiar al cliente: frases por sección y ayuda para elegir la forma de compra.
- **Ningún texto puede salirse ni encimarse** con otro elemento. Verificarlo en 360, 375, 768, 1280 y 1440 px antes de entregar.
- **Tono cálido y humano**, de tú a tú, como una casera de confianza. Nada que suene a robot.
- **Estilo Huerta, elegido por la dueña** (`packages/ui/src/tokens.css`): mandarina `#c7400c` como único color de acción (5,0:1 con texto blanco; el `#d9480f` original solo daba 4,3:1), fondos claros verde hoja y mantequilla, texto verde profundo.
- **Letra de la web: Mona Sans, como landonorris.com (pedido de la dueña, reemplaza a Fredoka/Figtree en la web).** Mayúsculas solo en los titulares de la portada y en las palabras gigantes decorativas (la dueña pidió que el manifiesto y los títulos de sección NO vayan todo en mayúsculas); títulos de sección y medianos en minúsculas (peso 800 / 750, muy apretados); texto en peso 400. Caveat sigue como toque a mano, solo en notas cortas y grandes. Las fuentes se cargan en `apps/web/src/app/layout.tsx` y los ajustes de la web están en `apps/web/src/app/tipografia.css` (se importa al final y sobreescribe los tokens solo en la web). **El logo conserva Fredoka 600** (`--f-logo`, el sol está medido para esa letra). La app de clientes y el panel siguen con Fredoka/Figtree hasta que la dueña pida cambiarlos. Antes rechazó cinco parejas (Fraunces, DM Serif, Caprasimo, Gloock…): no volver a ellas.
- **Logo "la i-sol"** (`packages/ui/src/Logo.tsx`): el nombre en minúsculas con un sol de ocho rayos en lugar del punto de la primera "i" (se usa la "ı" sin punto). **Colores del sol (pedido de la dueña):** disco amarillo `--sol`, rayos naranja `--sol-rayo` y el nombre en degradado de ámbar a naranja profundo (`--logo-a/b/c` en `tokens.css`). La altura del sol depende de la letra: está medida para Fredoka 600 con interlineado 1.15 (`canvas.measureText`); si cambia la letra hay que volver a medirla. El sol solo es el ícono de la pestaña (`apps/web/src/app/icon.svg`). El "sol de hojas" queda como símbolo secundario (`Simbolo`).
- **Las frutas de la portada son reales**, no dibujadas ni plásticas: modelos escaneados de Poly Haven (CC0) en `apps/web/public/frutas`, con texturas de 512 px. Se cargan desde `apps/web/src/tres/Frutos.tsx` respetando `NEXT_PUBLIC_BASE_PATH`. Hay palta, limón, lima, manzana, cebolla, camote, granada y kiwi; **no hay tomate ni zanahoria** reales disponibles. Se descartaron plátanos y peras porque el modelo salía como deditos sueltos.
- **Efectos de la portada (pedido de la dueña, estilo premium tipo Awwwards):** scroll con inercia (`Suave.tsx`, Lenis), títulos que se descubren palabra a palabra, texto que se escribe solo (`Escribiendo.tsx`), manifiesto fijo con palabras que se encienden, palabra gigante que se escribe y se borra, letras enormes que corren con el scroll, barra de progreso con un solcito, botones con imán y destello, tarjetas que se inclinan con el puntero (`Efectos.tsx`) y pie con el nombre gigante. **La dueña pidió quitar el círculo que seguía al cursor: no volver a ponerlo.** Todo se apaga con `prefers-reduced-motion` y sin JavaScript la página se ve completa. Estilos en `efectos.css` y `secciones.css`.
- **Secciones de confianza** (textos en `lib/textos.ts`, redactados desde los dolores del público: falta de tiempo, llegar tarde, no saber en qué puesto confiar, cargar y regatear, familiares mayores): ¿Te suena familiar? (`Dolores`), Quiénes somos (`Somos`), Nuestros compromisos, Dónde llegamos, Preguntas frecuentes y Súmate (equipo y clientes). Solo afirman lo que es cierto del servicio: sin cifras, años ni testimonios inventados, y sin precios ni condiciones de pago. La dueña debe revisar y ajustar la redacción con su historia real.
- **Capa visual `apps/web/src/app/vivo.css` (se carga al final):** portada con amanecer (degradado cálido de sol, hoja y durazno en vez de blanco liso) y el video de fondo desenfocado a propósito (las fotos de origen son de 400–700 px y no dan para 2K reales); manifiesto con fotos tipo polaroid que aparecen con la lectura y frases con marcador amarillo; "Quiénes somos" con collage en arco (el arco = amanecer), sello giratorio "Illari significa amanecer en quechua" y tres principios con foto; criterios de "Quién compra" con miniatura. Motivo propio: el arco del amanecer.
- **Illa es 2D, cálida y limpia** (`packages/ui/src/Illa.tsx`: contorno parejo de un solo color, sin filtro de temblor —el "temblor de lápiz" la hacía ver mal dibujada—, ojos grandes con brillo, mejillas, sonrisa abierta, raya al medio, trenzas con lazos y un solcito prendido en el mandil). **La dueña rechazó dos veces el 3D (muñeca de formas simples y avatar realista de Quaternius): no volver a ponerlo.** El avatar sigue en el historial de git (commit `2b98c57`).
- **Fotos reales del Mercado Grau** (de la dueña: originales en `scripts/video/originales`; `node scripts/video/preparar-fotos.mjs` las recorta sin precios, teléfonos de terceros ni caras de cerca, quita ruido, las agranda con Lanczos hasta 1600 px y deja WebP en `apps/web/public/fotos` más un máster 16:9 de 2560×1440 para los videos; es un escalado de calidad, no inventa detalle: las fotos de origen son de 400–700 px). Salen en "Hoy te traemos" (frutas, verduras, papas, carnes, pollo, pescados, huevos, abarrotes y la entrada del mercado; `CINTA_FOTOS` en `lib/contenido.ts`), miniaturas de "Arma tu lista" (`LISTA_GRUPOS`), "Quiénes somos", "Dónde llegamos" y los videos. La bolsa de cuadros azules (`fotos/bolsa-cuadros.webp`) se funde con la página con `mix-blend-mode: multiply` junto al formulario. **Ya no se usan fotos de archivo (Pexels).** No publicar fotos con precios legibles, teléfonos ni caras en primer plano sin permiso.
- **Secciones interactivas:** `TuTiempo` (dos controles y un gráfico con las horas al año que se van en el mercado; es solo aritmética con los números de la persona, sin cifras inventadas del servicio) y `ArmaLista` (chips por producto → papelito → pasa la lista al formulario por el evento `illari:lista`; se guarda en `localStorage`).
- **Videos** (`scripts/video/hacer-videos.mjs`, requiere ffmpeg, usa los máster de `preparar-fotos.mjs`; el fondo sale en 2K (`fondo.mp4`) y en 720p (`fondo-sd.mp4`, para celulares y conexiones medias); salida en `apps/web/public/video`): `proposito.mp4` para la sección *Nuestro propósito* (`Proposito.tsx`; las frases NO están quemadas en el video: se escriben encima según el segundo, desde `PROPOSITO` en `lib/contenido.ts`; si cambias el video, cambia esos tiempos) y `fondo.mp4` como fondo suave en bucle detrás del inicio (`FondoVideo.tsx`, opacidad baja para mantener el fondo claro; sin carnes ni pollo). Con `prefers-reduced-motion` o ahorro de datos se muestra solo la imagen fija; el video corre únicamente mientras se ve.
- **Bienvenida** (`apps/web/src/components/Bienvenida.tsx`): lo primero que ve quien entra; amanecer con Illa saludando, saludo según la hora ("qué bueno verte de nuevo" si ya visitó), botón "Pasa, estás en tu casa" que además despierta los sonidos. Sale una vez por visita (`sessionStorage`) y un script en el `<body>` evita el parpadeo al recargar.
- **Sonidos** sintetizados con Web Audio (`apps/web/src/lib/sonido.ts`), sin archivos de audio: golpecito al pulsar botones, pop cuando Illa habla, notita que sube en cada paso, pajaritos al amanecer y arpegio al enviar el pedido. Botón para silenciar en la cabecera; la elección se recuerda. Los navegadores solo dejan sonar tras el primer toque o clic de la persona.

Reglas de diseño de la dueña (globales): dirección de arte antes del código, nada de plantilla genérica, movimiento con función, responsive, accesible y `prefers-reduced-motion` respetado, verificar en navegador en escritorio y móvil, y decir qué skills se invocaron realmente.

## Forma de trabajo

- Fases funcionales; cada fase se prueba y se corrige antes de avanzar.
- Al entregar: qué se desarrolló, qué funciona, qué pruebas se hicieron, qué queda pendiente.
- Tomar las decisiones técnicas y creativas ya definidas sin consultar cada detalle; ser concreto y no repetir preguntas ya respondidas.
- Idioma del producto y la documentación: español (Perú).

## Estado

Ver `docs/estado.md` (fases, pendientes y datos que debe entregar la dueña).
