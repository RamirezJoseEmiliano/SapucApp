import type { Metadata } from "next";
import Link from "next/link";

import { FormularioRegistro } from "@/components/acceso/formulario-registro";
import { PantallaAcceso } from "@/components/acceso/pantalla-acceso";
import { RUTA_INGRESAR } from "@/lib/rutas";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function PaginaRegistro() {
  return (
    <PantallaAcceso
      frase={
        <>
          Sumate a la <span className="text-sol">peña.</span>
        </>
      }
      bajada="Con tu cuenta vas a poder descubrir Corrientes o publicar lo que ofrecés."
    >
      <h1 className="font-display text-[2.125rem] leading-[1.1] font-semibold tracking-[-0.01em] lg:text-[2.75rem]">
        Creá tu cuenta
      </h1>
      <p className="mt-3 text-xl leading-normal text-pretty text-muted-foreground">
        Son 3 pasos cortos. Lo que dice «opcional» lo podés dejar en blanco.
      </p>

      <div className="mt-8">
        <FormularioRegistro />
      </div>

      <p className="mt-10 text-center text-lg">
        ¿Ya tenés una cuenta?{" "}
        <Link
          href={RUTA_INGRESAR}
          className="inline-flex min-h-12 items-center font-bold underline decoration-fucsia decoration-2 underline-offset-4"
        >
          Ingresá acá
        </Link>
      </p>
    </PantallaAcceso>
  );
}
