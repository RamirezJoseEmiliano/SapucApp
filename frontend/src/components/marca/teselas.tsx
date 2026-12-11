import { cn } from "@/lib/utils";

// Teselas del mosaico "Sapucay": cuadrados de 100×100 con motivos de la noche de peña correntina.
// Son decorativas (aria-hidden): no transmiten información, solo identidad.
// Cada una recibe className para ubicarla en la grilla.

interface TeselaProps {
  className?: string;
}

function Cuadro({ className, children }: TeselaProps & { children: React.ReactNode }) {
  return (
    <svg
      className={cn("block aspect-square w-full", className)}
      viewBox="0 0 100 100"
      // Si la celda no es cuadrada, el dibujo la cubre entera (recortando un poco) en vez de dejar huecos.
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

/** Atardecer sobre el río Paraná. */
export function TeselaAtardecer({ className }: TeselaProps) {
  return (
    <Cuadro className={className}>
      <rect width="100" height="100" fill="#F25C45" />
      <path d="M18 60a32 32 0 0 1 64 0z" fill="#FFC247" />
      <rect x="12" y="68" width="76" height="6" rx="3" fill="#FFC247" />
      <rect x="25" y="79" width="50" height="6" rx="3" fill="#FFC247" />
      <rect x="38" y="90" width="24" height="6" rx="3" fill="#FFC247" />
    </Cuadro>
  );
}

/** El fuelle del acordeón: pliegues en zigzag. */
export function TeselaFuelle({ className }: TeselaProps) {
  return (
    <Cuadro className={className}>
      <rect width="100" height="100" fill="#4B1C56" />
      <polygon points="10,20 23.3,30 23.3,80 10,70" fill="#FF8A3D" />
      <polygon points="23.3,30 36.7,20 36.7,70 23.3,80" fill="#C8245E" />
      <polygon points="36.7,20 50,30 50,80 36.7,70" fill="#FF8A3D" />
      <polygon points="50,30 63.3,20 63.3,70 50,80" fill="#C8245E" />
      <polygon points="63.3,20 76.7,30 76.7,80 63.3,70" fill="#FF8A3D" />
      <polygon points="76.7,30 90,20 90,70 76.7,80" fill="#C8245E" />
    </Cuadro>
  );
}

/** La botonera de la verdulera (el acordeón de botones del chamamé): dos hileras de botones. */
export function TeselaBotonera({ className }: TeselaProps) {
  const izquierda = [18, 35, 52, 69, 86];
  const derecha = [26.5, 43.5, 60.5, 77.5];
  return (
    <Cuadro className={className}>
      <rect width="100" height="100" fill="#FFC247" />
      <rect x="18" y="10" width="8" height="80" rx="4" fill="#2A1033" />
      <g fill="#2A1033">
        {izquierda.map((y) => (
          <circle key={`i${y}`} cx="44" cy={y} r="6.5" />
        ))}
        {derecha.map((y) => (
          <circle key={`d${y}`} cx="66" cy={y} r="6.5" />
        ))}
      </g>
    </Cuadro>
  );
}

// Barras de la onda: altura y demora de cada una (las demoras se achican: suena como una ola, no como un metrónomo).
const BARRAS = [
  { x: 7, y: 42, alto: 16, demora: 220 },
  { x: 17, y: 33, alto: 34, demora: 250 },
  { x: 27, y: 21, alto: 58, demora: 275 },
  { x: 37, y: 10, alto: 80, demora: 295 },
  { x: 47, y: 15, alto: 70, demora: 312 },
  { x: 57, y: 23, alto: 54, demora: 326 },
  { x: 67, y: 30, alto: 40, demora: 338 },
  { x: 77, y: 36, alto: 28, demora: 348 },
  { x: 87, y: 42, alto: 16, demora: 356 },
];

/** El sapucay: la onda del grito, como un audio de WhatsApp. Las barras "suenan" una vez al cargar. */
export function TeselaSapucay({ className }: TeselaProps) {
  return (
    <Cuadro className={className}>
      <rect width="100" height="100" fill="#C8245E" />
      <g fill="#FFF3E0">
        {BARRAS.map((barra) => (
          <rect
            key={barra.x}
            className="barra-sapucay"
            style={{ "--demora": `${barra.demora}ms` } as React.CSSProperties}
            x={barra.x}
            y={barra.y}
            width="6"
            height={barra.alto}
            rx="3"
          />
        ))}
      </g>
    </Cuadro>
  );
}

/** La guitarra, que acompaña al acordeón en el chamamé. */
export function TeselaGuitarra({ className }: TeselaProps) {
  return (
    <Cuadro className={className}>
      <rect width="100" height="100" fill="#FF8A3D" />
      <g transform="rotate(32 50 50)" fill="#2A1033">
        <rect x="46.5" y="6" width="7" height="40" rx="2" />
        <rect x="43" y="2" width="14" height="11" rx="3.5" />
        <circle cx="50" cy="46" r="15" />
        <circle cx="50" cy="70" r="20" />
        <circle cx="50" cy="53" r="6.5" fill="#FF8A3D" />
        <rect x="42" y="74" width="16" height="4.5" rx="2.25" fill="#FF8A3D" />
      </g>
    </Cuadro>
  );
}

/** El río Paraná: tres ondas. */
export function TeselaRio({ className }: TeselaProps) {
  return (
    <Cuadro className={className}>
      <rect width="100" height="100" fill="#7A1743" />
      <g fill="none" stroke="#FFC247" strokeWidth="6" strokeLinecap="round">
        <path d="M-4 32q13.5-12 27 0t27 0 27 0 27 0" />
        <path d="M-4 52q13.5-12 27 0t27 0 27 0 27 0" />
        <path d="M-4 72q13.5-12 27 0t27 0 27 0 27 0" />
      </g>
    </Cuadro>
  );
}

/** El sol que se pone: arcos desde una esquina. */
export function TeselaSol({ className }: TeselaProps) {
  return (
    <Cuadro className={className}>
      <rect width="100" height="100" fill="#4B1C56" />
      <circle cx="0" cy="100" r="84" fill="#C8245E" />
      <circle cx="0" cy="100" r="60" fill="#F25C45" />
      <circle cx="0" cy="100" r="36" fill="#FFC247" />
    </Cuadro>
  );
}
