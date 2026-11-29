/**
 * Textos de las secciones de confianza de la página. Tono: cálido, de tú a tú, como una casera de confianza.
 * Todo lo que se afirma aquí es parte real de cómo trabaja Illari (no se inventan cifras, años ni testimonios).
 * Aquí tampoco van precios ni condiciones de pago: eso se coordina directamente con cada cliente.
 */

export const NAV = [
  { href: "#somos", texto: "Quiénes somos" },
  { href: "#formas", texto: "Formas de comprar" },
  { href: "#pasos", texto: "Cómo funciona" },
  { href: "#compromisos", texto: "Nuestros compromisos" },
  { href: "#preguntas", texto: "Preguntas" },
] as const;

/** "¿Te suena familiar?": lo que le pasa a quien necesita Illari, dicho como lo diría él o ella. */
export const DOLORES: { titulo: string; texto: string }[] = [
  {
    titulo: "Quieres comer fresco, pero el día no te alcanza.",
    texto: "Entre el trabajo, la universidad y tus hij@s, el mercado se queda para mañana. Y mañana, otra vez, no hay tiempo.",
  },
  {
    titulo: "Llegas tarde y ya no queda lo mejor.",
    texto: "La fruta en su punto y el pollo del día se van temprano. Cuando tú llegas, otros ya escogieron.",
  },
  {
    titulo: "No sabes en qué puesto confiar.",
    texto: "Si no tienes un casero de siempre, comprar es una lotería: lo bonito de arriba no siempre es lo de abajo.",
  },
  {
    titulo: "Cargar, esperar y regatear cansa.",
    texto: "Y al final te quedas con la duda de si pagaste lo justo por todo lo que llevaste.",
  },
  {
    titulo: "A alguien de tu familia ya le cuesta ir.",
    texto: "Tu mamá, tu abuela: toda la vida compraron ellas. Hoy te da pena verlas con las bolsas, y a ellas, pedir ayuda.",
  },
];

export const SOMOS = {
  titulo: "Una idea que nació para ayudar a otras madres.",
  parrafos: [
    "Illari nació de algo muy cercano: ayudar a otras madres. A las que se levantan temprano, tienen mil cosas por hacer y, aun así, quieren que en su mesa haya lo mejor.",
    "Sabemos lo exigentes que pueden ser las mamás con lo que compran: que esté bien fresco, que dure, que esté bien escogido. Por eso tu compra la hace una madre con años de experiencia en el mercado, que sabe qué llevar y qué dejar.",
    "Y Illari significa amanecer en quechua: la hora en que empezamos, cuando Tacna todavía duerme y ya estamos en el Mercado Grau saludando a los caseros.",
  ],
  frase: "Lo mejor de lo mejor para tu mesa.",
  principios: [
    { titulo: "Bien fresco", texto: "Frutas, verduras, carnes y pollo del día. Nada de lo que quedó de ayer." },
    { titulo: "De buena duración", texto: "Escogemos pensando en tu semana: que aguante, que rinda y no se malogre a los dos días." },
    { titulo: "Bien escogido", texto: "Pieza por pieza, como lo haría una mamá exigente. Si no nos convence, no lo llevamos." },
  ],
};

export const COMPROMISOS: { numero: string; titulo: string; texto: string }[] = [
  {
    numero: "01",
    titulo: "Nada sin tu permiso",
    texto: "No compramos hasta que apruebes la cotización. Y si algo no hay, tú ya nos dijiste qué hacer: cambiarlo por algo similar, consultarte o dejarlo.",
  },
  {
    numero: "02",
    titulo: "Precios reales, a la vista",
    texto: "Te pasamos un estimado con los precios del día y, al terminar, te mostramos lo que costó cada cosa. Sin sorpresas.",
  },
  {
    numero: "03",
    titulo: "Como para nuestra mesa",
    texto: "Si la palta está dura o el tomate está pasado, no lo llevamos. Tu mesa merece lo que pondríamos en la nuestra.",
  },
  {
    numero: "04",
    titulo: "Recordamos lo que te gusta",
    texto: "Guardamos tus preferencias y a tus caseros de confianza, para que cada compra salga más a tu gusto que la anterior.",
  },
  {
    numero: "05",
    titulo: "Una persona al otro lado",
    texto: "Nos escribes por WhatsApp y te responde alguien que sabe de tu pedido. Si algo sale mal, lo resolvemos contigo.",
  },
];

export const LLEGAMOS = {
  titulo: "Llegamos a toda Tacna. O nos vemos en el mercado.",
  opciones: [
    {
      titulo: "A tu casa",
      texto: "A cualquier rincón de la ciudad de Tacna. Coordinamos contigo el día y la hora para que estés cuando llegue.",
    },
    {
      titulo: "En el Mercado Grau",
      texto: "Si prefieres, quedamos en un punto del mercado y recoges tu compra ya hecha, sin recorrer los puestos.",
    },
  ],
  nota: "¿Vives en otra ciudad? Cuéntanos dónde: queremos llegar pronto a más hogares.",
};

export const PREGUNTAS: { pregunta: string; respuesta: string }[] = [
  {
    pregunta: "¿Qué puedo pedir?",
    respuesta: "Todo lo que se consigue en el Mercado Grau: frutas, verduras, tubérculos, carnes, pollo, huevos, abarrotes y hierbas.",
  },
  {
    pregunta: "¿Cómo hago mi pedido?",
    respuesta:
      "Como te quede más cómodo: con el formulario de esta página, por WhatsApp o desde tu cuenta en nuestra app. Puedes mandar tu lista, contarnos una idea (por ejemplo, el menú de la semana) o decirnos con qué caseros compras.",
  },
  {
    pregunta: "¿Cuánto me van a cobrar?",
    respuesta:
      "Primero te enviamos una cotización con los precios del día y nuestro servicio. Recién cuando tú la apruebas, compramos. Los detalles de pago los coordinamos contigo directamente por WhatsApp o llamada.",
  },
  {
    pregunta: "¿Y si no hay lo que pedí?",
    respuesta:
      "Nunca cambiamos un producto sin tu permiso. Para cada uno nos dices qué prefieres: reemplazarlo por algo similar, consultarte antes o dejarlo.",
  },
  {
    pregunta: "¿Dónde y cuándo lo recibo?",
    respuesta: "En tu casa, en cualquier parte de la ciudad de Tacna, o lo recoges en el Mercado Grau. El día y la hora los coordinamos contigo.",
  },
  {
    pregunta: "¿Puedo comprar con mis caseros de siempre?",
    respuesta: "Claro. Cuéntanos quiénes son y dónde queda su puesto, y compramos con ellos de tu parte.",
  },
  {
    pregunta: "¿Qué hago si algo salió mal?",
    respuesta:
      "Escríbenos por WhatsApp y lo resolvemos contigo. También puedes dejar tu reclamo en nuestro Libro de Reclamaciones; lo leemos y respondemos.",
  },
];

export const SUMATE = {
  titulo: "Haz de Illari tu casa.",
  texto: "Estamos armando una familia de gente de confianza: clientes que se vuelven amigos y personas que conocen el mercado.",
  cliente: { titulo: "Quiero mi primera compra", texto: "Cuéntanos qué necesitas. Te escribimos y lo vemos juntos, sin compromiso." },
  equipo: {
    titulo: "Quiero sumarme al equipo",
    texto: "Si conoces el Mercado Grau, tienes movilidad o tienes un puesto y quieres que compremos contigo, escríbenos.",
  },
};

export const GUIA_NUEVA: Record<string, string> = {
  somos: "Aquí te cuento quiénes somos. ¡Mucho gusto!",
  dolores: "Uy, esto lo he escuchado tanto… por eso existimos.",
  proposito: "Mira este video: aquí se cuenta por qué existimos.",
  tiempo: "Mueve las barras: ¡mira cuántas horas son!",
  lista: "Toca lo que usas en tu casa. Yo me encargo del resto.",
  compromisos: "Esto no es palabrería: es cómo trabajamos todos los días.",
  llegamos: "¿Tu casa o el mercado? Tú eliges.",
  preguntas: "¿Te quedó alguna duda? Mira aquí abajo.",
  sumate: "Ven, únete. Siempre hay un lugar en la mesa.",
};
