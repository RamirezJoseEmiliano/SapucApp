import type { Metadata } from "next";
import { Suspense } from "react";

import { AvisoLinkContrasena } from "@/components/acceso/aviso-link-contrasena";
import { FormularioContrasenaNueva } from "@/components/acceso/formulario-contrasena-nueva";
import { PantallaAcceso } from "@/components/acceso/pantalla-acceso";
import { leerLinkContrasena } from "@/lib/validaciones";

export const metadata: Metadata = { title: "Crear contraseña nueva" };

/** A esta página lleva el link del mail de «¿Olvidaste tu contraseña?» (?email=...&token=...). */
export default function PaginaRestablecerContrasena({
  searchParams,
}: PageProps<"/restablecer-contrasena">) {
  return (
    <PantallaAcceso
      frase={
        <>
          Ya casi <span className="text-sol">estás.</span>
        </>
      }
      bajada="Elegí tu contraseña nueva y volvé a disfrutar de Corrientes."
    >
      <h1 className="font-display text-[2.125rem] leading-[1.1] font-semibold tracking-[-0.01em] lg:text-[2.75rem]">
        Creá tu contraseña nueva
      </h1>

      {/* El email y el token vienen en la URL: leerlos hace dinámica esta parte, por eso va en Suspense. */}
      <Suspense fallback={null}>
        <ContenidoLink searchParams={searchParams} />
      </Suspense>
    </PantallaAcceso>
  );
}

/** Si el link trae un email y un token con buena pinta, muestra el formulario; si no, lo avisa. */
async function ContenidoLink({
  searchParams,
}: Pick<PageProps<"/restablecer-contrasena">, "searchParams">) {
  const { email, token } = await searchParams;
  const link = leerLinkContrasena(email, token);
  if (!link) return <AvisoLinkContrasena motivo="incompleto" />;

  // Si el token venció o ya se usó, lo dice la API al guardar (no hay forma de saberlo antes).
  return <FormularioContrasenaNueva email={link.email} token={link.token} />;
}
