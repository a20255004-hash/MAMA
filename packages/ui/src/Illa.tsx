import { useId, type SVGProps } from "react";

export type GestoIlla = "saluda" | "canasta" | "celebra";

/* Paleta cálida: piel morena clara, pelo casi negro, blusa crema y mandil de la marca. */
const LINEA = "#4a2c1f";
const PIEL = "#dc9d70";
const PIEL_LUZ = "#efbb92";
const PIEL_SOMBRA = "#c68459";
const PELO = "#2a1712";
const PELO_BRILLO = "#6a4234";
const BLUSA = "#fbefd8";
const BLUSA_SOMBRA = "#ecd5ab";
const ORO = "#ffc933";
const ORO_OSC = "#f2a900";
const ACCION = "var(--accion, #c7400c)";
const ACCION_LUZ = "#e0663a";
const LABIO = "#7d2620";

/** Contorno principal (silueta) y contorno fino (detalles): mismo color, trazo limpio y parejo. */
const T = { stroke: LINEA, strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const T2 = { stroke: LINEA, strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Un brazo con manga: primero el contorno más ancho y encima la tela. */
function Brazo({ d, ancho = 26 }: { d: string; ancho?: number }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={LINEA} strokeWidth={ancho + 4.4} />
      <path d={d} stroke={BLUSA} strokeWidth={ancho} />
      <path d={d} stroke={BLUSA_SOMBRA} strokeWidth={ancho * 0.22} transform="translate(-4 0)" opacity="0.7" />
    </g>
  );
}

/** Mano cerrada, que sujeta algo (las asas de la bolsa o la canasta). */
function Mano({ x, y, r = 12 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={PIEL} {...T} />
      <path d={`M${x - r * 0.55} ${y - r * 0.15}q${r * 0.5} ${r * 0.5} ${r * 1.1} 0`} stroke={PIEL_SOMBRA} strokeWidth="1.6" strokeLinecap="round" fill="none" />
    </g>
  );
}

/** Mano abierta: palma con cuatro dedos y pulgar. `lado` -1 la refleja para la mano izquierda. */
function Palma({ x, y, giro = 0, lado = 1 }: { x: number; y: number; giro?: number; lado?: 1 | -1 }) {
  const dedos: [number, number, number, number][] = [
    [-8.5, -7, -11.5, -25],
    [-2.8, -9, -3.5, -29],
    [3.4, -8.5, 5, -28],
    [9, -5, 14, -21],
  ];
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${lado} 1)`}>
      {dedos.map(([x1, y1, x2, y2], i) => (
        <path key={`c${i}`} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={LINEA} strokeWidth="10.600" strokeLinecap="round" />
      ))}
      <path d="M-9 5L-19 -3" stroke={LINEA} strokeWidth="11" strokeLinecap="round" />
      <ellipse rx="12.500" ry="13.500" fill={PIEL} {...T} />
      {dedos.map(([x1, y1, x2, y2], i) => (
        <path key={`d${i}`} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={PIEL} strokeWidth="6.400" strokeLinecap="round" />
      ))}
      <path d="M-9 5L-19 -3" stroke={PIEL} strokeWidth="6.800" strokeLinecap="round" />
      <ellipse rx="10.800" ry="11.800" fill={PIEL} />
      <path d="M-4 8q4 3 8 0" stroke={PIEL_SOMBRA} strokeWidth="1.600" strokeLinecap="round" fill="none" opacity="0.8" />
    </g>
  );
}

/** Una trenza: cinco tramos que se cruzan, más finos hacia abajo, y su lazo amarillo. */
function Trenza({ lado }: { lado: -1 | 1 }) {
  const tramos: [number, number, number, number][] = [
    [80, 160, 11.500, 14],
    [77, 180, 11, 13.500],
    [75, 199, 10.500, 13],
    [74, 217, 9.500, 12],
    [74, 234, 8.500, 11],
  ];
  const f = (x: number) => (lado === -1 ? x : 240 - x);
  return (
    <g>
      {tramos.map(([x, y, rx, ry], i) => (
        <g key={i} transform={`translate(${f(x)} ${y}) rotate(${(i % 2 ? 20 : -20) * -lado})`}>
          <ellipse rx={rx} ry={ry} fill={PELO} {...T2} />
          <path
            d={`M${-rx * 0.4} ${-ry * 0.6}C${rx * 0.25} ${-ry * 0.25} ${rx * 0.25} ${ry * 0.3} ${-rx * 0.2} ${ry * 0.65}`}
            stroke={PELO_BRILLO}
            strokeWidth="2.200"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      ))}
      <g transform={`translate(${f(74)} 251)`}>
        <path d="M-2 5L-6 17M2 5L6 16" stroke={LINEA} strokeWidth="6" strokeLinecap="round" />
        <path d="M-2 5L-6 17M2 5L6 16" stroke={ORO} strokeWidth="3" strokeLinecap="round" />
        <path d="M-14 -8L0 0L-14 8Z" fill={ORO} {...T2} />
        <path d="M14 -8L0 0L14 8Z" fill={ORO} {...T2} />
        <circle r="4.200" fill={ACCION} {...T2} />
      </g>
      <ellipse cx={f(74)} cy="272" rx="5.500" ry="8" fill={PELO} {...T2} />
    </g>
  );
}

/**
 * La bolsa de rafia a cuadros azules y blancos con tres franjas de colores y asas blancas, la de toda la vida
 * en el mercado (copiada de las fotos de la dueña), con la verdura asomando.
 */
function BolsaAguayo({ x, y, id }: { x: number; y: number; id: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        <pattern id={`${id}-cuadros`} width="13" height="13" patternUnits="userSpaceOnUse">
          <rect width="13" height="13" fill="#fbfaf4" />
          <rect width="6.500" height="13" fill="#3f6fb5" opacity="0.72" />
          <rect width="13" height="6.500" fill="#3f6fb5" opacity="0.72" />
        </pattern>
      </defs>
      <clipPath id={`${id}-aguayo`}>
        <path d="M0 8h60l-5 52a8 8 0 0 1-8 7H13a8 8 0 0 1-8-7z" />
      </clipPath>
      {/* lo que asoma */}
      <ellipse cx="18" cy="6" rx="15" ry="11" fill="#78a845" {...T2} />
      <path d="M10 2c4 4 10 4 14 0M14 8c4 3 8 3 11 0" stroke="#4d7a2c" strokeWidth="1.800" strokeLinecap="round" fill="none" />
      <path d="M36 12L44-8" stroke="#e8731f" strokeWidth="7" strokeLinecap="round" />
      <path d="M43-8l-4-10M45-8l1-11M47-7l5-8" stroke="#4f8a35" strokeWidth="2.600" strokeLinecap="round" />
      <path d="M48 14L56-4" stroke="#e8731f" strokeWidth="7" strokeLinecap="round" />
      <path d="M55-4l-4-9M57-4l1-10M59-3l5-7" stroke="#4f8a35" strokeWidth="2.600" strokeLinecap="round" />
      {/* cuerpo tejido */}
      <g clipPath={`url(#${id}-aguayo)`}>
        <rect x="-2" y="0" width="66" height="70" fill={`url(#${id}-cuadros)`} />
        {[13, 27, 41].map((fx) => (
          <g key={fx}>
            <rect x={fx} y="0" width="7" height="70" fill="#e9cf45" />
            <rect x={fx + 2.500} y="0" width="2" height="70" fill="#d4485c" />
            <rect x={fx - 1.200} y="0" width="1.200" height="70" fill="#1f2a44" />
            <rect x={fx + 7} y="0" width="1.200" height="70" fill="#1f2a44" />
          </g>
        ))}
        <path d="M0 14h60" stroke="#1f56b8" strokeWidth="1.200" strokeDasharray="2 1.500" />
      </g>
      <path d="M0 8h60l-5 52a8 8 0 0 1-8 7H13a8 8 0 0 1-8-7z" fill="none" {...T} />
      {/* asas */}
      <path d="M14 8C14-14 22-20 30-20S46-14 46 8" fill="none" stroke={LINEA} strokeWidth="6" strokeLinecap="round" opacity="0.55" />
      <path d="M14 8C14-14 22-20 30-20S46-14 46 8" fill="none" stroke="#fffdf6" strokeWidth="4.200" strokeLinecap="round" />
    </g>
  );
}

/** Bolsa de malla con naranjas. */
function BolsaMalla({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M10 6C10-12 18-18 26-18" fill="none" stroke="#b83a2a" strokeWidth="3.200" strokeLinecap="round" />
      {(
        [
          [16, 22],
          [36, 20],
          [26, 38],
          [8, 40],
          [44, 40],
        ] as [number, number][]
      ).map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="14" fill={i % 2 ? "#f08a1c" : "#f4a02a"} {...T2} />
          <path d={`M${cx - 6} ${cy - 5}q4-4 8-3`} stroke="#fff" strokeOpacity="0.55" strokeWidth="2" strokeLinecap="round" fill="none" />
        </g>
      ))}
      <path
        d="M-2 14L58 14M-4 28L60 28M-4 42L60 42M8 6L-4 52M24 6L18 56M40 6L44 56M52 8L62 52M-2 20L50 52M14 6L60 38"
        stroke="#b83a2a"
        strokeWidth="1.400"
        strokeOpacity="0.8"
        fill="none"
      />
      <path d="M-4 14C-6 36 4 56 28 58C52 56 62 36 60 14" fill="none" stroke="#b83a2a" strokeWidth="2" />
    </g>
  );
}

/**
 * Illa: la compradora que acompaña al cliente. Ilustración limpia y cálida: contornos parejos de un solo
 * color, luces y sombras suaves, ojos grandes con brillo, mejillas rosadas, sonrisa abierta, raya al medio,
 * dos trenzas con lazos y un solcito prendido en el mandil. Va de la cabeza a la cintura.
 * El mandil toma el color de acción del estilo activo.
 *
 * Las clases `illa__*` permiten animarla desde CSS (parpadeo y saludo).
 */
export function Illa({
  gesto = "saluda",
  titulo,
  sinNaranjas = false,
  ...props
}: {
  gesto?: GestoIlla;
  titulo?: string;
  /** Quita la bolsa de malla con naranjas del gesto "saluda" (la app de clientes la usa así). */
  sinNaranjas?: boolean;
} & SVGProps<SVGSVGElement>) {
  const id = useId();
  const boca = `${id}-boca`;
  const rubor = `${id}-rubor`;
  const gPiel = `${id}-piel`;
  const gPelo = `${id}-pelo`;
  const gBlusa = `${id}-blusa`;

  return (
    <svg
      viewBox="0 0 240 320"
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      focusable="false"
      {...props}
    >
      <defs>
        <clipPath id={boca}>
          <path d="M102 138C109 144 131 144 138 138C136 153 129 157 120 157C111 157 104 153 102 138Z" />
        </clipPath>
        <radialGradient id={rubor}>
          <stop offset="0" stopColor="#ee6f6a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ee6f6a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={gPiel} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={PIEL_LUZ} />
          <stop offset="0.65" stopColor={PIEL} />
          <stop offset="1" stopColor="#d28f63" />
        </linearGradient>
        <linearGradient id={gPelo} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b2219" />
          <stop offset="1" stopColor={PELO} />
        </linearGradient>
        <linearGradient id={gBlusa} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffaf0" />
          <stop offset="1" stopColor={BLUSA} />
        </linearGradient>
      </defs>

      {/* cabello por detrás */}
      <path
        d="M58 118C50 66 82 30 120 30C158 30 190 66 182 118C180 142 168 154 156 154L84 154C72 154 60 142 58 118Z"
        fill={`url(#${gPelo})`}
        {...T}
      />

      {/* blusa */}
      <path d="M36 320V272C36 228 72 200 120 200C168 200 204 228 204 272V320Z" fill={`url(#${gBlusa})`} {...T} />
      <path d="M36 320V272C36 250 46 232 62 222C52 244 52 290 56 320Z" fill={BLUSA_SOMBRA} opacity="0.6" />
      <path d="M204 320V272C204 250 194 232 178 222C188 244 188 290 184 320Z" fill={BLUSA_SOMBRA} opacity="0.4" />

      {/* cuello y escote con su bordado */}
      <path d="M105 148C105 172 102 190 96 202L144 202C138 190 135 172 135 148Z" fill="#d89a6e" {...T2} />
      <path d="M94 200C100 222 140 222 146 200Z" fill="#d89a6e" {...T2} />
      <path d="M92 199C98 226 142 226 148 199" fill="none" stroke={ACCION} strokeWidth="5" strokeLinecap="round" />
      <path d="M92 199C98 226 142 226 148 199" fill="none" stroke={ORO} strokeWidth="2.200" strokeLinecap="round" strokeDasharray="0.1 5.200" />

      {/* mandil: peto, tirantes y bolsillo cosido */}
      <path d="M84 320C86 296 90 272 96 250C106 256 113 258 120 258C127 258 134 256 144 250C150 272 154 296 156 320Z" fill={ACCION} {...T} />
      <path d="M99 252L92 208M141 252L148 208" stroke={LINEA} strokeWidth="11.500" strokeLinecap="round" />
      <path d="M99 252L92 208M141 252L148 208" stroke={ACCION} strokeWidth="7.500" strokeLinecap="round" />
      <rect x="103" y="284" width="34" height="24" rx="7" fill={ACCION_LUZ} {...T2} />
      <path d="M108 289h24" stroke="#fff" strokeOpacity="0.6" strokeWidth="1.500" strokeDasharray="3 3" strokeLinecap="round" />
      {/* el solcito de Illari prendido en el peto */}
      <g transform="translate(120 270)">
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <path key={a} d="M0 -4.600V-7.400" stroke={ORO_OSC} strokeWidth="1.700" strokeLinecap="round" transform={`rotate(${a})`} />
        ))}
        <circle r="3.800" fill={ORO} stroke={LINEA} strokeWidth="1" />
      </g>

      {/* brazos que cuelgan */}
      {gesto === "saluda" && <Brazo d="M62 214C52 230 52 244 56 254" />}
      {gesto === "canasta" && (
        <g>
          <circle cx="98" cy="246" r="17" fill="#e02a1a" {...T2} />
          <path d="M98 230c-4-1-8 1-9 4 3 0 6-1 9-1s6 1 9 1c-1-3-5-5-9-4z" fill="#2f7d46" />
          <ellipse cx="130" cy="244" rx="16" ry="14" fill="#a9c92b" {...T2} />
          <circle cx="156" cy="248" r="14" fill="#f58a16" {...T2} />
          <path d="M134 236c6-16 18-22 28-22-2 12-10 20-22 24z" fill="#2f7d46" {...T2} />
          <path d="M70 256h100l-9 44a10 10 0 0 1-10 8H89a10 10 0 0 1-10-8z" fill="#c98a4b" {...T} />
          <path d="M75 270h90M78 286h84M94 256l5 52M120 256v52M146 256l-5 52" stroke="#a66d33" strokeWidth="3" />
          <path d="M68 256h104" stroke="#a66d33" strokeWidth="8" strokeLinecap="round" />
          <Brazo d="M62 214C48 234 54 252 72 262" />
          <Brazo d="M178 214C192 234 186 252 168 262" />
        </g>
      )}
      {gesto === "celebra" && (
        <g>
          <Brazo d="M62 214C44 200 34 176 34 152" />
          <Brazo d="M178 214C196 200 206 176 206 152" />
        </g>
      )}

      {/* trenzas, por delante de los hombros */}
      <Trenza lado={-1} />
      <Trenza lado={1} />

      {/* lo que lleva en la mano izquierda, por delante de las trenzas */}
      {gesto === "saluda" && (
        <g>
          <BolsaAguayo x={24} y={282} id={id} />
          {!sinNaranjas && <BolsaMalla x={80} y={266} />}
          <Mano x={56} y={258} />
        </g>
      )}
      {gesto === "canasta" && (
        <g>
          <Mano x={76} y={264} />
          <Mano x={164} y={264} />
        </g>
      )}

      {/* orejas y aretes */}
      <ellipse cx="63" cy="116" rx="9" ry="11" fill={PIEL} {...T2} />
      <ellipse cx="177" cy="116" rx="9" ry="11" fill={PIEL} {...T2} />
      <circle cx="62" cy="134" r="5.200" fill="none" stroke={ORO_OSC} strokeWidth="2.800" />
      <circle cx="178" cy="134" r="5.200" fill="none" stroke={ORO_OSC} strokeWidth="2.800" />

      {/* rostro */}
      <path
        d="M63 108C63 72 89 52 120 52C151 52 177 72 177 108C177 140 152 166 120 166C88 166 63 140 63 108Z"
        fill={`url(#${gPiel})`}
        {...T}
      />

      {/* mejillas y pecas */}
      <circle cx="83" cy="130" r="17" fill={`url(#${rubor})`} />
      <circle cx="157" cy="130" r="17" fill={`url(#${rubor})`} />
      {[
        [79, 124],
        [86, 122],
        [91, 127],
        [149, 127],
        [154, 122],
        [161, 124],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="1.200" fill="#a8683f" opacity="0.65" />
      ))}

      {/* cejas suaves */}
      <path d="M85 96C92 89 104 89 111 94M129 94C136 89 148 89 155 96" stroke={PELO} strokeWidth="3.400" strokeLinecap="round" fill="none" />

      {/* ojos grandes, cálidos y con brillo */}
      <g className="illa__ojos">
        <ellipse cx="98" cy="111" rx="8.500" ry="10" fill="#2a1712" />
        <ellipse cx="142" cy="111" rx="8.500" ry="10" fill="#2a1712" />
        <ellipse cx="98" cy="113.500" rx="6" ry="6.800" fill="#6b3a22" opacity="0.85" />
        <ellipse cx="142" cy="113.500" rx="6" ry="6.800" fill="#6b3a22" opacity="0.85" />
        <circle cx="101.500" cy="106.500" r="3.200" fill="#fff" />
        <circle cx="145.500" cy="106.500" r="3.200" fill="#fff" />
        <circle cx="94.500" cy="116.500" r="1.600" fill="#fff" />
        <circle cx="138.500" cy="116.500" r="1.600" fill="#fff" />
        <path d="M88 105C91 99 105 99 108 105M132 105C135 99 149 99 152 105" stroke={PELO} strokeWidth="2.600" strokeLinecap="round" fill="none" />
        <path d="M88.500 105.500l-4-3M151.500 105.500l4-3" stroke={PELO} strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* naricita */}
      <path d="M116.500 128C118.500 131 121.500 131 123.500 128" stroke={PIEL_SOMBRA} strokeWidth="2.600" strokeLinecap="round" fill="none" />

      {/* sonrisa abierta con dientes y lengüita */}
      <path d="M102 138C109 144 131 144 138 138C136 153 129 157 120 157C111 157 104 153 102 138Z" fill={LABIO} {...T2} strokeWidth={1.800} />
      <g clipPath={`url(#${boca})`}>
        <path d="M100 137C109 143 131 143 140 137L140 146C131 151 109 151 100 146Z" fill="#fffdf8" />
        <ellipse cx="120" cy="157" rx="11" ry="7" fill="#e8665f" />
      </g>
      <path d="M99.500 137.500q-3 3-1 7M140.500 137.500q3 3 1 7" stroke={LINEA} strokeWidth="1.800" strokeLinecap="round" fill="none" opacity="0.75" />

      {/* cabello de adelante: raya al medio, hacia los costados */}
      <path d="M62 114C52 66 84 36 120 36C118 58 104 76 88 88C76 97 68 106 62 114Z" fill={`url(#${gPelo})`} {...T} />
      <path d="M178 114C188 66 156 36 120 36C122 58 136 76 152 88C164 97 172 106 178 114Z" fill={`url(#${gPelo})`} {...T} />
      <path d="M90 54C98 46 108 42 117 41M150 54C142 46 132 42 123 41" stroke={PELO_BRILLO} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M72 96q4-9 12-14M168 96q-4-9-12-14" stroke={PELO_BRILLO} strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* brazo derecho: el que saluda o celebra, siempre por delante */}
      {gesto === "saluda" && (
        <g className="illa__saludo">
          <Brazo d="M178 214C198 200 208 178 208 152" />
          <Palma x={208} y={134} giro={4} />
        </g>
      )}
      {gesto === "celebra" && (
        <g>
          <Palma x={34} y={134} giro={-4} lado={-1} />
          <Palma x={206} y={134} giro={4} />
          <path d="M14 98l-8-9M34 88l-2-13M54 98l6-11M226 98l8-9M206 88l2-13M186 98l-6-11" stroke={ACCION} strokeWidth="3.600" strokeLinecap="round" />
          <circle cx="12" cy="72" r="4" fill={ORO} />
          <circle cx="228" cy="72" r="4" fill={ORO} />
          <circle cx="120" cy="20" r="4" fill={ACCION} />
        </g>
      )}
    </svg>
  );
}
