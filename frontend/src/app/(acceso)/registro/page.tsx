import type { Metadata } from "next";
import Link from "next/link";

import { FormularioRegistro } from "@/components/acceso/formulario-registro";
import { RUTA_INGRESAR } from "@/lib/rutas";

export const metadata: Metadata = { title: "Crear cuenta" };

// ESQUELETO FUNCIONAL: el diseño se aplica después.
export default function PaginaRegistro() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">Creá tu cuenta</h1>
      <FormularioRegistro />
      <p>
        ¿Ya tenés cuenta? <Link href={RUTA_INGRESAR}>Ingresá</Link>
      </p>
    </main>
  );
}
