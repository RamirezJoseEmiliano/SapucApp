import type { Metadata } from "next";
import Link from "next/link";

import { FormularioIngreso } from "@/components/acceso/formulario-ingreso";
import { RUTA_REGISTRO } from "@/lib/rutas";

export const metadata: Metadata = { title: "Ingresar" };

// ESQUELETO FUNCIONAL: el diseño se aplica después.
export default function PaginaIngresar() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      <h1 className="text-3xl font-bold">Ingresar</h1>
      <FormularioIngreso />
      <p>
        ¿Es tu primera vez? <Link href={RUTA_REGISTRO}>Creá tu cuenta</Link>
      </p>
    </main>
  );
}
