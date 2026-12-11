import { SearchX } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { RUTA_SERVICIOS } from "@/lib/rutas";
import { cn } from "@/lib/utils";

// Se ve cuando el servicio no existe, todavía no está publicado o la dirección está mal (/servicios/abc).
// Reemplaza toda la página del detalle, por eso tiene su propio <main>. El encabezado sigue arriba
// (viene de servicios/layout.tsx) y el título de la pestaña lo pone generateMetadata en page.tsx.
export default function ServicioNoEncontrado() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col px-4 pt-6 pb-14 sm:px-8 lg:pt-10">
      <div className="flex flex-col items-start gap-5 rounded-3xl border-2 border-border bg-card p-6 sm:p-10">
        <span aria-hidden className="grid size-16 place-items-center rounded-2xl bg-sol text-noche">
          <SearchX className="size-8" />
        </span>
        <h1 className="font-display text-[2.125rem] leading-[1.1] font-semibold tracking-[-0.01em] text-balance lg:text-[2.75rem]">
          No encontramos este servicio
        </h1>
        <p className="max-w-[40rem] text-xl leading-normal text-pretty">
          Puede que el prestador lo haya pausado o que el enlace esté incompleto. Mirá los demás: hay peñas,
          alojamientos, traslados y guías.
        </p>
        <Link href={RUTA_SERVICIOS} className={cn(buttonVariants({ size: "lg" }), "max-sm:w-full")}>
          Ver todos los servicios
        </Link>
      </div>
    </main>
  );
}
