import { useId, type ReactNode, type SVGProps } from "react";

export type GestoIlla = "saluda" | "canasta" | "celebra";

/* Paleta cálida: piel morena clara, pelo casi negro, blusa crema y mandil de la marca. */
const LINEA = "#4a2c1f";
const PIEL = "#e2a577";
const PIEL_LUZ = "#efbd94";
const PIEL_SOMBRA = "#c98760";
const PELO = "#2a1712";
const PELO_BRILLO = "#5a382b";
const BLUSA = "#f7e6c8";
const BLUSA_SOMBRA = "#e8cfa5";
const ORO = "#ffc933";
const ORO_OSC = "#f2a900";
const ACCION = "var(--accion, #c7400c)";
const ACCION_LUZ = "#e0663a";

const TRAZO = { stroke: LINEA, strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Un brazo con contorno: primero el trazo oscuro más ancho y encima el relleno. */
function Brazo({ d, ancho = 27, color = BLUSA }: { d: string; ancho?: number; color?: string }) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={LINEA} strokeWidth={ancho + 4.8} />
      <path d={d} stroke={color} strokeWidth={ancho} />
    </g>
  );
}

function Mano({ x, y, r = 14 }: { x: number; y: number; r?: number }) {
  return <circle cx={x} cy={y} r={r} fill={PIEL} {...TRAZO} />;
}

/** Un tramo de trenza: óvalos que se cruzan, como cabello trenzado de verdad, con su lazo amarillo. */
function Trenza({ x, lado }: { x: number; lado: -1 | 1 }) {
  return (
    <g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${x + lado * i * 0.8} ${160 + i * 20}) rotate(${i % 2 ? 18 : -18})`}>
          <ellipse rx="12.5" ry="14.5" fill={PELO} {...TRAZO} strokeWidth={1.8} />
          <path d="M-4.500 -8c4 4 4 13 0 17" stroke={PELO_BRILLO} strokeWidth="2.400" strokeLinecap="round" fill="none" />
        </g>
      ))}
      <g transform={`translate(${x + lado * 2.4} 240)`}>
        <path d="M-13 -8L0 0L-13 8z" fill={ORO} {...TRAZO} strokeWidth={1.8} />
        <path d="M13 -8L0 0L13 8z" fill={ORO} {...TRAZO} strokeWidth={1.8} />
        <circle r="4" fill={ORO_OSC} {...TRAZO} strokeWidth={1.6} />
      </g>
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
      <ellipse cx="18" cy="6" rx="15" ry="11" fill="#78a845" {...TRAZO} strokeWidth={1.8} />
      <path d="M10 2c4 4 10 4 14 0M14 8c4 3 8 3 11 0" stroke="#4d7a2c" strokeWidth="1.800" strokeLinecap="round" fill="none" />
      <path d="M36 12L44-8" stroke="#e8731f" strokeWidth="7" strokeLinecap="round" />
      <path d="M36 12L44-8" stroke={LINEA} strokeWidth="1.400" strokeLinecap="round" opacity="0.5" />
      <path d="M43-8l-4-10M45-8l1-11M47-7l5-8" stroke="#4f8a35" strokeWidth="2.600" strokeLinecap="round" />
      <path d="M48 14L56-4" stroke="#e8731f" strokeWidth="7" strokeLinecap="round" />
      <path d="M55-4l-4-9M57-4l1-10M59-3l5-7" stroke="#4f8a35" strokeWidth="2.600" strokeLinecap="round" />
      {/* cuerpo tejido */}
      <g clipPath={`url(#${id}-aguayo)`}>
        <rect x="-2" y="0" width="66" height="70" fill={`url(#${id}-cuadros)`} />
        {/* las tres franjas de colores de la bolsa real: amarillo, rojo y negro */}
        {[13, 27, 41].map((fx) => (
          <g key={fx}>
            <rect x={fx} y="0" width="7" height="70" fill="#e9cf45" />
            <rect x={fx + 2.500} y="0" width="2" height="70" fill="#d4485c" />
            <rect x={fx - 1.200} y="0" width="1.200" height="70" fill="#1f2a44" />
            <rect x={fx + 7} y="0" width="1.200" height="70" fill="#1f2a44" />
          </g>
        ))}
        <path d="M0 14h60" stroke="#1f56b8" strokeWidth="1.200" strokeDasharray="2 1.500" />
        <path d="M-2 70L-2 8h64v62z" fill="none" />
      </g>
      <path d="M0 8h60l-5 52a8 8 0 0 1-8 7H13a8 8 0 0 1-8-7z" fill="none" {...TRAZO} />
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
          <circle cx={cx} cy={cy} r="14" fill={i % 2 ? "#f08a1c" : "#f4a02a"} {...TRAZO} strokeWidth={1.8} />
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
 * Illa: la compradora que acompaña al cliente, dibujada como a mano: contornos de lápiz con un
 * leve temblor, mejillas rosadas, pecas, sonrisa abierta, dos trenzas con lazos y sus bolsas de mercado.
 * Va de la cabeza a la cintura. El mandil toma el color de acción del estilo activo.
 *
 * Las clases `illa__*` permiten animarla desde CSS (parpadeo y saludo).
 */
export function Illa({
  gesto = "saluda",
  titulo,
  ...props
}: { gesto?: GestoIlla; titulo?: string } & SVGProps<SVGSVGElement>) {
  const id = useId();
  const boca = `${id}-boca`;
  const mano = `${id}-mano`;
  const rubor = `${id}-rubor`;
  const cuerpo: ReactNode = null;
  void cuerpo;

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
          <path d="M98 139Q120 146 142 139Q138 163 120 163Q102 163 98 139Z" />
        </clipPath>
        {/* Temblor suave de lápiz: nada queda perfectamente recto, como en un dibujo hecho a mano. */}
        <filter id={mano} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="7" result="ruido" />
          <feDisplacementMap in="SourceGraphic" in2="ruido" scale="2.8" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <radialGradient id={rubor}>
          <stop offset="0" stopColor="#ee6f6a" stopOpacity="0.62" />
          <stop offset="1" stopColor="#ee6f6a" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g filter={`url(#${mano})`}>
        {/* cabello por detrás */}
        <ellipse cx="120" cy="100" rx="66" ry="64" fill={PELO} {...TRAZO} />

        {/* blusa */}
        <path d="M44 320v-64c0-36 32-62 76-62s76 26 76 62v64z" fill={BLUSA} {...TRAZO} />
        <path d="M58 320v-58M182 320v-58" stroke={BLUSA_SOMBRA} strokeWidth="3" strokeLinecap="round" />

        {/* cuello y escote */}
        <rect x="103" y="148" width="34" height="42" rx="13" fill={PIEL_SOMBRA} {...TRAZO} strokeWidth={1.8} />
        <path d="M94 184Q120 214 146 184Z" fill={PIEL_SOMBRA} {...TRAZO} strokeWidth={1.8} />
        {[
          [100, 190, ORO],
          [109, 199, ACCION],
          [120, 202, ORO],
          [131, 199, ACCION],
          [140, 190, ORO],
        ].map(([cx, cy, color]) => (
          <circle key={`${cx}`} cx={cx as number} cy={cy as number} r="3" fill={color as string} stroke={LINEA} strokeWidth="1" />
        ))}
        <path d="M91 188Q120 220 149 188" fill="none" stroke={ORO_OSC} strokeWidth="1.400" strokeDasharray="3 3" strokeLinecap="round" />

        {/* mandil con bolsillo cosido */}
        <path d="M86 320v-84c11 7 23 10 34 10s23-3 34-10v84z" fill={ACCION} {...TRAZO} />
        <path d="M94 238L86 192M146 238L154 192" stroke={LINEA} strokeWidth="13.500" strokeLinecap="round" />
        <path d="M94 238L86 192M146 238L154 192" stroke={ACCION} strokeWidth="9" strokeLinecap="round" />
        <rect x="103" y="268" width="34" height="26" rx="7" fill={ACCION_LUZ} {...TRAZO} strokeWidth={1.8} />
        <path d="M108 273h24" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.600" strokeDasharray="3 3" strokeLinecap="round" />

        {/* trenzas */}
        <Trenza x={70} lado={-1} />
        <Trenza x={170} lado={1} />

        {/* brazo izquierdo (a la izquierda de la pantalla) y lo que lleva, según el gesto */}
        {gesto === "saluda" && (
          <g>
            <Brazo d="M62 212C52 228 52 244 56 254" />
            <BolsaAguayo x={24} y={282} id={id} />
            <BolsaMalla x={80} y={266} />
            {/* las asas pasan por la mano */}
            <Mano x={56} y={258} />
            <path d="M50 262l-3 9M62 263l4 8" stroke={PIEL} strokeWidth="6" strokeLinecap="round" />
          </g>
        )}

        {gesto === "canasta" && (
          <g>
            <circle cx="98" cy="246" r="17" fill="#e02a1a" {...TRAZO} strokeWidth={1.8} />
            <path d="M98 230c-4-1-8 1-9 4 3 0 6-1 9-1s6 1 9 1c-1-3-5-5-9-4z" fill="#2f7d46" />
            <ellipse cx="130" cy="244" rx="16" ry="14" fill="#a9c92b" {...TRAZO} strokeWidth={1.8} />
            <circle cx="156" cy="248" r="14" fill="#f58a16" {...TRAZO} strokeWidth={1.8} />
            <path d="M134 236c6-16 18-22 28-22-2 12-10 20-22 24z" fill="#2f7d46" {...TRAZO} strokeWidth={1.6} />
            <path d="M70 256h100l-9 44a10 10 0 0 1-10 8H89a10 10 0 0 1-10-8z" fill="#c98a4b" {...TRAZO} />
            <path d="M75 270h90M78 286h84M94 256l5 52M120 256v52M146 256l-5 52" stroke="#a66d33" strokeWidth="3" />
            <path d="M68 256h104" stroke="#a66d33" strokeWidth="8" strokeLinecap="round" />
            <Brazo d="M62 212C48 232 54 252 72 262" />
            <Mano x={76} y={264} />
            <Brazo d="M178 212C192 232 186 252 168 262" />
            <Mano x={164} y={264} />
          </g>
        )}

        {/* orejas y aretes */}
        <circle cx="66" cy="116" r="10" fill={PIEL} {...TRAZO} strokeWidth={1.8} />
        <circle cx="174" cy="116" r="10" fill={PIEL} {...TRAZO} strokeWidth={1.8} />
        <circle cx="65" cy="134" r="5.500" fill="none" stroke={ORO_OSC} strokeWidth="3" />
        <circle cx="175" cy="134" r="5.500" fill="none" stroke={ORO_OSC} strokeWidth="3" />

        {/* rostro */}
        <ellipse cx="120" cy="112" rx="55" ry="57" fill={PIEL} {...TRAZO} />
        <path d="M80 128c10 18 26 28 40 28s30-10 40-28c-8 10-24 18-40 18s-32-8-40-18z" fill={PIEL_SOMBRA} opacity="0.28" />
        <ellipse cx="104" cy="92" rx="22" ry="12" fill={PIEL_LUZ} opacity="0.5" />

        {/* mejillas y pecas */}
        <circle cx="84" cy="136" r="15" fill={`url(#${rubor})`} />
        <circle cx="156" cy="136" r="15" fill={`url(#${rubor})`} />
        {[
          [78, 130],
          [86, 127],
          [92, 133],
          [148, 133],
          [154, 127],
          [162, 130],
          [117, 124],
          [123, 126],
        ].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="1.200" fill="#a8683f" opacity="0.7" />
        ))}

        {/* cejas suaves y levantadas */}
        <path d="M84 96Q98 86 112 94M128 94Q142 86 156 96" stroke={PELO} strokeWidth="4" strokeLinecap="round" fill="none" />

        {/* ojos grandes, cálidos y brillantes */}
        <g className="illa__ojos">
          <ellipse cx="98" cy="114" rx="8" ry="9.500" fill="#2a1712" />
          <ellipse cx="142" cy="114" rx="8" ry="9.500" fill="#2a1712" />
          <ellipse cx="98" cy="116" rx="5.500" ry="6" fill="#6b3a22" opacity="0.8" />
          <ellipse cx="142" cy="116" rx="5.500" ry="6" fill="#6b3a22" opacity="0.8" />
          <circle cx="101" cy="110" r="3" fill="#fff" />
          <circle cx="145" cy="110" r="3" fill="#fff" />
          <circle cx="94.500" cy="118" r="1.500" fill="#fff" />
          <circle cx="138.500" cy="118" r="1.500" fill="#fff" />
          <path d="M89 108q-3-3-6-2M91 104q-2-4-5-4M151 108q3-3 6-2M149 104q2-4 5-4" stroke={PELO} strokeWidth="1.800" strokeLinecap="round" fill="none" />
        </g>

        {/* naricita */}
        <path d="M115 128Q120 133 125 128" stroke={PIEL_SOMBRA} strokeWidth="3" strokeLinecap="round" fill="none" />

        {/* sonrisa abierta con dientes y lengüita */}
        <path d="M98 139Q120 146 142 139Q138 163 120 163Q102 163 98 139Z" fill="#7d2620" {...TRAZO} strokeWidth={2} />
        <g clipPath={`url(#${boca})`}>
          <path d="M96 138Q120 145 144 138L144 148Q120 155 96 148Z" fill="#fffdf8" />
          <ellipse cx="120" cy="162" rx="12" ry="8" fill="#e8665f" />
        </g>
        <path d="M95 137q-5 4-1 9M145 137q5 4 1 9" stroke={LINEA} strokeWidth="2.200" strokeLinecap="round" fill="none" opacity="0.8" />

        {/* flequillo con raya al medio y mechones sueltos */}
        <path d="M66 112C64 62 96 42 120 42s56 20 54 70C165 87 144 70 120 68C96 70 75 87 66 112Z" fill={PELO} {...TRAZO} />
        <path d="M120 44V68" stroke={PELO_BRILLO} strokeWidth="2.600" strokeLinecap="round" />
        <path d="M90 60Q106 50 118 52M140 56Q152 58 158 68" stroke={PELO_BRILLO} strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M76 92q6-10 16-14M164 92q-6-10-16-14" stroke={PELO_BRILLO} strokeWidth="1.800" strokeLinecap="round" fill="none" />
        <path d="M70 100q-4 8-3 16M170 100q4 8 3 16" stroke={PELO} strokeWidth="2.600" strokeLinecap="round" fill="none" />

        {/* brazo derecho: el que saluda o celebra */}
        {gesto === "saluda" && (
          <g className="illa__saludo">
            <Brazo d="M178 212C198 198 208 176 208 150" />
            <circle cx="208" cy="134" r="15" fill={PIEL} {...TRAZO} />
            <path d="M198 122l-7-13M207 118l-1-16M217 122l6-13" stroke={LINEA} strokeWidth="11.500" strokeLinecap="round" />
            <path d="M198 122l-7-13M207 118l-1-16M217 122l6-13" stroke={PIEL} strokeWidth="7.500" strokeLinecap="round" />
            <circle cx="208" cy="134" r="12.500" fill={PIEL} />
          </g>
        )}

        {gesto === "celebra" && (
          <g>
            <Brazo d="M62 212C44 198 34 174 34 148" />
            <Mano x={34} y={134} r={15} />
            <Brazo d="M178 212C196 198 206 174 206 148" />
            <Mano x={206} y={134} r={15} />
            <path d="M16 100l-8-10M34 92l-2-14M52 102l6-12M224 100l8-10M206 92l2-14M188 102l-6-12" stroke={ACCION} strokeWidth="4" strokeLinecap="round" />
            <circle cx="14" cy="74" r="4" fill={ORO} />
            <circle cx="226" cy="74" r="4" fill={ORO} />
            <circle cx="120" cy="22" r="4" fill={ACCION} />
          </g>
        )}
      </g>
    </svg>
  );
}
