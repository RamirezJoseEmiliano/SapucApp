import type { Metadata } from "next";
import { Suspense } from "react";

import { salir } from "@/actions/auth";
import { obtenerUsuarioActual } from "@/lib/usuario-actual";

export const metadata: Metadata = { title: "Inicio" };

// ESQUELETO FUNCIONAL: el diseño se aplica después.
export default function PaginaInicio({ searchParams }: PageProps<"/inicio">) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-6">
      {/* Leer la sesión pasa en el momento del pedido: por eso va dentro de <Suspense>. */}
      <Suspense fallback={<p>Cargando tus datos…</p>}>
        <Saludo searchParams={searchParams} />
      </Suspense>
      <form action={salir}>
        <button type="submit">Cerrar sesión</button>
      </form>
    </main>
  );
}

async function Saludo({ searchParams }: Pick<PageProps<"/inicio">, "searchParams">) {
  const usuario = await obtenerUsuarioActual();
  const { bienvenida } = await searchParams;

  if (!usuario) {
    return <p role="alert">No pudimos cargar tus datos. Revisá tu conexión y recargá la página.</p>;
  }

  return (
    <div>
      {bienvenida === "1" && <p role="status">¡Tu cuenta está lista!</p>}
      <h1 className="text-3xl font-bold">¡Hola, {usuario.nombre}!</h1>
      <p>Tu cuenta: {usuario.rol}</p>
    </div>
  );
}
