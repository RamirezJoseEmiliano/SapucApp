import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";

import { AvisoSinConexion, EnlaceVolver, SoloPrestadores } from "@/components/cuenta/avisos";
import { FormularioPublicar } from "@/components/publicar/formulario-publicar";
import { hoyEnArgentina } from "@/lib/fechas";
import { RUTA_MIS_SERVICIOS, RUTA_PUBLICAR_SERVICIO } from "@/lib/rutas";
import { obtenerUsuarioActual } from "@/lib/usuario-actual";

export const metadata: Metadata = { title: "Publicar un servicio" };

export default function PaginaPublicarServicio() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-6 pb-14 sm:px-8 lg:pt-8">
      <EnlaceVolver href={RUTA_MIS_SERVICIOS}>Volver a Mis servicios</EnlaceVolver>
      <div>
        <h1 className="font-display text-[2.125rem] leading-[1.1] font-semibold tracking-[-0.01em] lg:text-[2.75rem]">
          Publicá tu servicio
        </h1>
        <p className="mt-3 text-xl leading-normal text-pretty text-muted-foreground">
          Son 5 pasos. Lo que dice «opcional» lo podés dejar en blanco.
        </p>
      </div>

      <div className="mt-2">
        <Suspense fallback={<FormularioCargando />}>
          <ContenidoPublicar />
        </Suspense>
      </div>
    </main>
  );
}

/** Revisa que sea un prestador y muestra el formulario. Lee la sesión: va dentro de <Suspense>. */
async function ContenidoPublicar() {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) {
    return <AvisoSinConexion titulo="No pudimos cargar el formulario" reintentar={RUTA_PUBLICAR_SERVICIO} />;
  }
  if (usuario.rol !== "Prestador") return <SoloPrestadores />;

  // La fecha de hoy (para no dejar elegir días que ya pasaron) se lee en cada visita, después de io().
  await io();
  return <FormularioPublicar hoy={hoyEnArgentina()} />;
}

function FormularioCargando() {
  return (
    <div aria-busy="true" className="flex min-h-96 items-start gap-3 text-xl">
      <span
        aria-hidden
        className="mt-1 size-6 animate-spin rounded-full border-3 border-input/40 border-t-noche motion-reduce:animate-none"
      />
      <span role="status">Cargando el formulario…</span>
    </div>
  );
}
