import { ArrowLeft, Info, WifiOff } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { RUTA_INICIO } from "@/lib/rutas";
import { cn } from "@/lib/utils";

/** "← Volver a Mis servicios": arriba de cada página privada, para saber siempre cómo volver. */
export function EnlaceVolver({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 items-center gap-2 self-start rounded-lg text-lg font-bold underline decoration-fucsia decoration-2 underline-offset-4"
    >
      <ArrowLeft aria-hidden className="size-6 shrink-0" />
      {children}
    </Link>
  );
}

interface AvisoSinConexionProps {
  titulo: string;
  /** A dónde lleva "Volver a intentar" (la misma página). */
  reintentar: string;
}

/** Cuando la API no responde: qué pasó y un botón para probar de nuevo. */
export function AvisoSinConexion({ titulo, reintentar }: AvisoSinConexionProps) {
  return (
    <section
      aria-labelledby="aviso-sin-conexion"
      className="flex flex-col items-start gap-4 rounded-3xl border-2 border-destructive bg-error-suave p-6 sm:p-10"
    >
      <WifiOff aria-hidden className="size-10 text-destructive" />
      <h2 id="aviso-sin-conexion" className="font-display text-3xl font-semibold text-destructive">
        {titulo}
      </h2>
      <p className="text-xl">Revisá tu conexión a internet y volvé a intentar en un ratito.</p>
      <Link href={reintentar} className={cn(buttonVariants({ size: "lg" }), "mt-2")}>
        Volver a intentar
      </Link>
    </section>
  );
}

interface AvisoOtraCuentaProps {
  id: string;
  titulo: string;
  children: ReactNode;
}

/** Para quien entra a una página pensada para otro tipo de cuenta: qué es esta parte y cómo volver. */
function AvisoOtraCuenta({ id, titulo, children }: AvisoOtraCuentaProps) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col items-start gap-4 rounded-3xl border-2 border-sol bg-nacar p-6 sm:p-10"
    >
      <Info aria-hidden className="size-10 text-noche" />
      <h2 id={id} className="font-display text-3xl font-semibold">
        {titulo}
      </h2>
      <p className="max-w-[40rem] text-xl leading-normal">{children}</p>
      <Link href={RUTA_INICIO} className={cn(buttonVariants({ size: "lg" }), "mt-2")}>
        Ir a tu inicio
      </Link>
    </section>
  );
}

/**
 * Para quien entra a una página de prestadores con otra cuenta (por ejemplo, de turista).
 * `children` reemplaza la explicación, para decir qué es la página en la que está.
 */
export function SoloPrestadores({ children }: { children?: ReactNode }) {
  return (
    <AvisoOtraCuenta id="solo-prestadores" titulo="Esta parte es para prestadores">
      {children ??
        "Publicar servicios y ver «Mis servicios» es para las cuentas de prestador: las de quienes ofrecen peñas, alojamientos, traslados o recorridos guiados."}
    </AvisoOtraCuenta>
  );
}

/** Para quien entra a una página de turistas (como «Mis reservas») con otra cuenta. */
export function SoloTuristas() {
  return (
    <AvisoOtraCuenta id="solo-turistas" titulo="Esta parte es para turistas">
      «Mis reservas» es para las cuentas de turista: las de quienes reservan lugar en peñas, alojamientos, traslados
      o recorridos guiados.
    </AvisoOtraCuenta>
  );
}
