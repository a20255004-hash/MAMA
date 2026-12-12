# Estado del proyecto

## Fases

1. **Web comercial y cimientos** — construida (cinematográfica 3D) y publicada, con bienvenida cálida al entrar.
2. **Base de datos** — Supabase "Illari" creada y con las migraciones 0001 a 0004 aplicadas (ver abajo).
3. **App de clientes y Illari Central (panel)** — primera versión construida; falta probarlas con personas reales (ver "Qué está probado").
4. **Entregas, paquetes, caseros, Libro de Reclamaciones, privacidad y app instalable** — construidos en la segunda tanda (migración 0005).
5. **Reportes, gráficos, varias ciudades y textos legales finales** — pendiente.

## Qué hay

- Monorepo con `apps/web`, `apps/app` (clientes), `apps/admin` (Illari Central), `packages/ui` (tokens, marca, estilos de app) y `packages/db` (datos, validación y todas las llamadas a Supabase).
- **Web:** escenas 3D, carrusel, pasos, Illa como guía, formulario que guarda la solicitud y abre WhatsApp, bienvenida (saludo según la hora, una vez por visita), logo con colores del sol.
- **App de clientes (`/app`):** crear cuenta y entrar, "Mi casa" (datos y direcciones), hacer un pedido en tres pasos (lista propia, compra delegada o caseros), ver el estado, aprobar la cotización y cancelar mientras no se compra.
- **Illari Central (`/central`):** solo para el equipo. *Hoy* (solicitudes de la web y pedidos en marcha), *Pedidos* (precios, cotización con versiones, avance de estado, notas, cuentas del pedido), *Comprar* (modo compras para el celular, con reglas de sustitución), *Caja* (dos cuentas separadas: dinero de clientes y negocio), *Reclamos* (Libro de Reclamaciones con plazo), *Equipo* (roles) y *Catálogo*.
- **Segunda tanda:** *Entregas* (programar quién y cuándo, la repartidora marca "salí" y "entregado" desde su celular y el pedido se actualiza solo), *Paquetes* (crear, editar y publicar; aparecen en la web y en la app), *Mi casa* con preferencias de compra y caseros de confianza (la compradora los ve al comprar), Libro de Reclamaciones y Privacidad en la web (`/reclamaciones/`, `/privacidad/`, enlazados en el pie), y app/panel instalables en el celular (manifiesto, íconos del sol y modo sin conexión que solo guarda la carcasa, nunca datos de pedidos).
- **Base de datos:** seguridad por filas en todas las tablas, funciones que validan quién actúa y en qué estado está el pedido, libro de caja que no permite mezclar dinero de clientes con ingresos del negocio, y plazo de 15 días hábiles en los reclamos.

## Qué está probado

- La seguridad de la base de datos se probó simulando a un visitante, dos clientas y una administradora (qué ve y qué puede hacer cada una, cotizar, aprobar, comprar, caja). Todo quedó como se esperaba, y se corrigió un fallo que apareció en la prueba (migración 0004).
- La bienvenida se probó en escritorio y celular (360 y 375 px).
- Falta probar de punta a punta, con una cuenta real, el recorrido completo en el navegador de la app y del panel.

## Publicación

- El sitio es estático: GitHub Pages no ejecuta código de servidor. Los datos se leen y escriben desde el navegador con la clave publicable y la seguridad por filas.
- Una sola publicación arma las tres aplicaciones (`.github/workflows/pages.yml`):
  - https://a20255004-hash.github.io/MAMA/ — página comercial
  - https://a20255004-hash.github.io/MAMA/app/ — app de clientes
  - https://a20255004-hash.github.io/MAMA/central/ — Illari Central
- La URL y la clave publicable de Supabase están por defecto en `packages/db/src/cliente.ts` (son públicas por diseño). La clave `service_role` nunca entra al repositorio.

## Pendiente para que todo funcione con personas reales

- [ ] **Supabase → Authentication → URL Configuration:** poner como *Site URL* `https://a20255004-hash.github.io/MAMA/app/` y agregar a *Redirect URLs* `https://a20255004-hash.github.io/MAMA/app/**` y `https://a20255004-hash.github.io/MAMA/central/**`. Sin esto, el enlace del correo de confirmación no vuelve a la app.
- [ ] **Supabase → Authentication → Providers → Email:** hoy exige confirmar el correo y el servicio de correo gratuito envía muy pocos mensajes por hora. Para empezar con su mamá y su equipo conviene desactivar "Confirm email" (la persona entra al instante); se vuelve a activar con un servicio de correo propio cuando haya más clientes.
- [ ] **La dueña crea su cuenta** en la app de clientes y se le da el rol de administración (se hace con una consulta a la base de datos; hace falta su correo). Después ella cambia los roles del resto del equipo desde *Equipo*.
- [ ] Probar el recorrido completo: solicitud en la web → pedido → cotización → aprobación → compra → cuentas → entrega.

## Tercera tanda: portada profesional

- Menú con Quiénes somos, Formas de comprar, Cómo funciona, Nuestros compromisos y Preguntas (en el celular, menú a pantalla completa).
- Secciones nuevas: ¿Te suena familiar?, Quiénes somos, Nuestros compromisos, Dónde llegamos, Preguntas frecuentes y Súmate; pie de página completo con el nombre gigante, enlaces legales y RUC.
- Scroll con inercia y más efectos.
- Se quitó el círculo que seguía al cursor, y la Illa de la esquina ya no se recorta.

## Cuarta tanda: más vida, menos texto

- **Illa vuelve a ser 2D**, redibujada con un estilo cálido y humano (trazo a mano, mejillas, sonrisa abierta). Se eliminó el avatar 3D (no convenció a la dueña); sigue en el historial de git (commit `2b98c57`) por si se quisiera retomar.
- **"Te comprendemos"** (antes "Te entendemos") y "hij@s" en lugar de "los chicos".
- **"Quiénes somos"** cuenta la historia real: una idea para ayudar a otras madres que se levantan temprano; su mamá, con años de experiencia, escoge lo mejor (fresco, de buena duración, bien escogido).
- **Fotos reales del Mercado Grau** (enviadas por la dueña, en `scripts/video/originales`; recortes en `apps/web/public/fotos` con `scripts/video/preparar-fotos.mjs`): salen en "Hoy te traemos" (frutas, verduras, papas, pollo, pescados y la entrada del mercado), en las miniaturas de "Arma tu lista", en "Quiénes somos" y en "Dónde llegamos". Se recortaron para no mostrar precios ni teléfonos de puestos ajenos. **Faltan fotos propias de carnes, huevos, abarrotes y hierbas** (por ahora esos grupos muestran solo su inicial). **Pendiente de la dueña:** confirmar que tiene permiso para usar estas fotos (varias parecen venir de redes o de noticias) y el consentimiento de las personas que se ven de cerca (el vendedor de pescados).
- **"Tu tiempo"** (nuevo): dos controles y un gráfico que muestran cuántas horas del año se van en ir al mercado. Es solo una cuenta con los números de la persona; no promete cifras del servicio.
- **"Arma tu lista"** (nuevo): la persona toca lo que suele comprar, se escribe su papelito y con un toque pasa al formulario del pedido (queda escrita en el mensaje). Se recuerda en el navegador.
- **Videos** (hechos con `scripts/video/hacer-videos.mjs`, ffmpeg y las mismas fotos reales): *Nuestro propósito* (sección nueva, con las frases escritas encima según el segundo del video, pausa y puntos para saltar) y un fondo suave en bucle detrás del inicio. Con "menos movimiento" o ahorro de datos se ve una imagen fija.
- **Illa lleva la bolsa de rafia a cuadros azules** de las fotos del mercado (y la de malla con naranjas). Si la dueña manda fotos de otras bolsas, se pueden dibujar igual.
- **Redacción:** cada idea tiene su lugar (quién compra, permiso, precios, entrega) y las demás secciones la retoman con "como te contamos".
- El pie de página tenía dos soles; ahora solo uno (el del logo).

## Quinta tanda: letra, calidad y más fotos

- **Letra de la web: Mona Sans**, la de landonorris.com (pedido de la dueña): titulares en mayúsculas pesadas, texto en peso normal. El logo sigue en Fredoka. La app de clientes y el panel no se tocaron.
- **Fotos mejoradas**: se les quita el ruido y se agrandan con calidad hasta 1600 px (no se puede inventar detalle: las originales son pequeñas; con fotos más grandes se verán mejor). Nuevas: carnes, huevos y abarrotes (ya salen en "Hoy te traemos" y en "Arma tu lista"). Se recortaron de nuevo las de pollo, papas, frutas y pescados para no mostrar teléfonos ni caras de cerca.
- **Videos en alta calidad**: el fondo del inicio ahora es 2K (y 720p en celulares) y el de "Nuestro propósito" es 1080p. Las fotos verticales ya no se estiran: se ven enteras sobre su propio fondo desenfocado.
- **Bolsas**: la bolsa de Illa copia la real (cuadros azules, tres franjas de colores, asas blancas) y la foto real de la bolsa va junto al formulario de pedido.
- **Hierbas**: ya hay foto propia (puesto de verduras de hoja y hierbas). No se usaron las de pasillo con limones, Caja Tacna ni puestos con globos: muestran precios, teléfonos o el logo de una entidad financiera.

## Sexta tanda: portada, manifiesto, Quiénes somos e Illa

- **Portada**: el fondo ya no es blanco liso: es un amanecer cálido (sol, hoja y durazno). El video de fondo va desenfocado a propósito, como luz suave: las fotos de origen son de 400–700 px y no dan para 2K reales, así que mostrarlas grandes siempre se vería borroso. Se usa solo la versión de 720p (carga más rápido). Para fotos realmente nítidas hay que volver a tomarlas con el celular, en horizontal y con buena luz.
- **Manifiesto**: ya no va todo en mayúsculas; el texto se enciende y se queda encendido, con las frases clave resaltadas, y van apareciendo fotos reales del recorrido (entrada del Grau, pasillo, bolsa). Se corrigió un fallo que apagaba de nuevo el texto al final del recorrido.
- **Quiénes somos**: collage de fotos en arco (el arco es el amanecer), sello giratorio "Illari significa amanecer en quechua", frases resaltadas y tres principios con foto. **Quién compra**: cada criterio lleva su miniatura.
- **Tipografía**: mayúsculas solo en los titulares de la portada y las palabras gigantes; el resto en minúsculas.
- **Illa rediseñada**: sin el "temblor de lápiz" (era lo que la hacía ver mal dibujada); proporciones limpias, ojos grandes con brillo, trenzas con lazos, manos abiertas y un solcito en el mandil. Cambia en la web, en la app y en el panel (comparten el dibujo).

## Séptima tanda: memoria, guía y cotización descargable

- **Web:** botón «Mi cuenta» en la cabecera (y en el menú del celular) y enlace «Equipo Illari: entrar a Illari Central» al final del pie.
- **Illari Central:** guía de bienvenida con Illa (se abre sola la primera vez por persona, según su rol, y siempre se puede volver a abrir con «Ver la guía»); cada sección del menú dice para qué sirve; la cotización trae una ayuda «¿Qué es cotizar?» y se descarga en PDF o Word (`apps/admin/src/lib/cotizacion.ts`, usa `jspdf`). Los botones ahora se llaman «Enviar cotización al cliente».
- **Catálogo con imágenes:** banner con foto real del mercado por categoría, dibujito por producto y buscador (`packages/ui/src/productos.ts`). Todavía no se pueden subir fotos propias de cada producto: requiere Supabase Storage y una migración (`imagen_url`).
- **App de clientes (memoria de Illari):** «Repetir mi pedido», «Lo que sueles pedir» (se arma solo con lo que la persona ya pidió, función `misHabitos` en `@illari/db`), «Lo que recordamos de ti» (preferencias y caseros) y frases de Illa que cambian según lo que la persona suele pedir. No hay favoritos propios todavía.

## Octava tanda: Clientes (el CRM de Illari Central)

- **Clientes** (`/central/clientes/`, solo administración): todas las casas con sus pedidos terminados, los que están en marcha, el último pedido y lo que dejaron (servicio + delivery; el dinero de productos no cuenta como ingreso). Buscador por nombre, celular o etiqueta, orden y filtros con conteo.
- **Cómo va cada cliente** (reglas a la vista al pasar el cursor, en `packages/db/src/crm.ts`): *Por estrenar* (ningún pedido terminado), *Regular* (menos de 3 terminados), *Frecuente* (3 o más y pidió en los últimos 45 días), *Por reactivar* (ya compró y lleva más de 45 días sin pedir). Los umbrales son constantes (`PEDIDOS_PARA_FRECUENTE`, `DIAS_PARA_REACTIVAR`): se ajustan en un solo lugar.
- **Ficha del cliente** (`/central/cliente/?id=…`): datos, historial de pedidos, **Lo que más pide** (un papelito a mano armado con sus compras reales), etiquetas, notas del equipo (solo las ve la administración), direcciones, preferencias y caseros. Botón de WhatsApp con el saludo ya escrito (para quien está por reactivar, uno distinto; sin ofertas inventadas) y «Anotar pedido» con el celular ya puesto.
- **Base de datos** (migración `0006_clientes_crm.sql`, ya aplicada): `etiquetas_hogar` y `notas_hogar`, con seguridad por filas solo para la administración de la misma ciudad. Viven aparte de `hogares` a propósito: el cliente puede editar su propia casa y no debe poder ver ni cambiar lo que el equipo anota de él. Probado: una cuenta sin rol de administración ve 0 notas y 0 etiquetas.
- **Límite conocido:** los números se calculan en el navegador con las primeras 1000 casas y 5000 pedidos. Para el tamaño actual sobra; si el negocio crece mucho, conviene pasar el cálculo a una vista SQL.

## Todavía no existe (se hará por fases)

- Favoritos reales (corazón en un producto), pedidos que se repiten cada semana, chat con la compradora, calificación del servicio, avisos al celular y seguimiento de la entrega en vivo.
- Reportes y gráficos (ventas, ganancia por mes) y cajas por compradora. Los clientes frecuentes ya se ven en *Clientes*.
- Editar los datos de un cliente (nombre, celular, personas) desde su ficha en Central: hoy solo los edita él en la app.
- Varias ciudades: la base ya está preparada (todo lleva `ciudad_id`), falta la pantalla para abrir una ciudad nueva.
- Desactivar a una persona del equipo (hoy solo se cambia su rol).
- Términos y condiciones: necesitan tus datos legales y tu aprobación.
- Testimonios de clientes en la web: se agregarán cuando haya clientes reales que acepten; no se inventan.
- Enviar correos desde el sistema (copia de la respuesta a un reclamo, avisos): requiere un servicio de correo propio.

## Decisiones pendientes de la dueña

- **Marca:** ya decidió nombre, lema, logo (con colores del sol), colores, letras y nombre del panel. Faltan los elementos característicos (toldo, cenefa andina, etiquetas, sello) si quiere sumarlos.
- **Estructura de la web:** aprobar Quiénes somos, Nuestros compromisos, Dónde llegamos, Preguntas frecuentes y el pie de página completo con Libro de Reclamaciones.

## Datos que debe entregar la dueña

- Datos legales para el pie de página y los textos legales: razón social (o nombre completo con RUC), RUC, domicilio, correo de contacto, horario y redes. Si falta alguno, no se muestra: no se inventa.
- Consultar "Illari" en el buscador de marcas de INDECOPI antes de registrarla.
- Paquetes reales: nombres y contenido.
- Modelo de cobro del servicio (solo para el panel; no se publica).
- Confirmar con un asesor legal el Libro de Reclamaciones (plazo de 15 días hábiles, datos obligatorios y la entrega de copia al consumidor) y revisar la página de Privacidad.
- Completar `apps/web/src/lib/empresa.ts` con los datos legales; mientras estén vacíos no se muestran.
