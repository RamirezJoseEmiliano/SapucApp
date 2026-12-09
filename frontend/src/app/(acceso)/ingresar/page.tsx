import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AvisoAcceso } from "@/components/acceso/aviso-acceso";
import { FormularioIngreso } from "@/components/acceso/formulario-ingreso";
import { PantallaAcceso } from "@/components/acceso/pantalla-acceso";
import { buttonVariants } from "@/components/ui/button";
import { RUTA_REGISTRO } from "@/lib/rutas";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Ingresar" };

export default function PaginaIngresar() {
  return (
    <PantallaAcceso
      frase={
        <>
          Corrientes te recibe con un <span className="text-sol">sapucay.</span>
        </>
      }
      bajada="Peñas de chamamé, alojamientos, traslados y guías, en un solo lugar."
    >
      <h1 className="font-display text-[2.125rem] leading-[1.1] font-semibold tracking-[-0.01em] lg:text-[2.75rem]">
        Ingresá a tu cuenta
      </h1>
      <p className="mt-3 text-xl leading-normal text-pretty text-muted-foreground">
        Si sos turista o prestador, ingresá con tu email y tu contraseña.
      </p>

      {/* "Cerraste sesión" o "Por seguridad cerramos tu sesión": depende de la URL, por eso va en Suspense. */}
      <Suspense fallback={null}>
        <AvisoAcceso />
      </Suspense>

      <div className="mt-8">
        <FormularioIngreso />
      </div>

      <section className="mt-10 border-t-2 pt-8" aria-labelledby="titulo-cuenta-nueva">
        <h2 id="titulo-cuenta-nueva" className="text-xl font-bold">
          ¿Es tu primera vez en SapucApp?
        </h2>
        <p className="mt-1 text-lg text-pretty text-muted-foreground">
          Crear tu cuenta es rápido: son 3 pasos cortos.
        </p>
        <Link
          href={RUTA_REGISTRO}
          className={cn(buttonVariants({ variant: "outline", size: "xl" }), "mt-4 w-full")}
        >
          Crear una cuenta
        </Link>
      </section>

      {/* En celular el panel de marca es chico: el dato cultural va acá abajo. */}
      <div className="mt-10 rounded-2xl bg-muted p-5 lg:hidden">
        <p className="text-lg">
          <span className="font-display text-xl font-bold">¿Sapucay?</span> Del guaraní{" "}
          <span className="font-bold">sapukái</span>, «grito». Es el grito que acompaña al chamamé.
        </p>
      </div>
    </PantallaAcceso>
  );
}
