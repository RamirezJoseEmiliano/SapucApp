import { cn } from "@/lib/utils";

interface LogoProps {
  /** "oscuro" para usarlo sobre el violeta noche; "claro" sobre fondo crema. */
  tono: "oscuro" | "claro";
  /** Un poco más chico en celulares (menos de 640px), para que entre al lado de un botón. */
  compacto?: boolean;
  className?: string;
}

/**
 * Logo de SapucApp: un sol con la onda del sapucay (el grito del chamamé) adentro,
 * y el nombre con "App" resaltado.
 */
export function Logo({ tono, compacto = false, className }: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <svg
        className={cn("shrink-0 lg:size-12", compacto ? "size-9 sm:size-10" : "size-10")}
        viewBox="0 0 40 40"
        aria-hidden="true"
        focusable="false"
      >
        <circle cx="20" cy="20" r="20" fill="#FFC247" />
        <path
          d="M6.5 20 10 15.5l4 9 4-13 4 17 4-13 4 9 3.5-4.5"
          fill="none"
          stroke="#2A1033"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={cn(
          "font-display leading-none font-bold tracking-tight lg:text-[2rem]",
          compacto ? "text-[1.5rem] sm:text-[1.75rem]" : "text-[1.75rem]",
          tono === "oscuro" ? "text-nacar" : "text-noche",
        )}
      >
        Sapuc<span className={tono === "oscuro" ? "text-sol" : "text-fucsia"}>App</span>
      </span>
    </span>
  );
}
