import type { Metadata } from "next";

import { FormularioOlvideContrasena } from "@/components/acceso/formulario-olvide-contrasena";
import { PantallaAcceso } from "@/components/acceso/pantalla-acceso";

export const metadata: Metadata = { title: "Olvidé mi contraseña" };

export default function PaginaOlvideContrasena() {
  return (
    <PantallaAcceso
      frase={
        <>
          Te damos una <span className="text-sol">mano.</span>
        </>
      }
      bajada="Te mandamos un link a tu email y en un minuto tenés tu contraseña nueva."
    >
      <h1 className="font-display text-[2.125rem] leading-[1.1] font-semibold tracking-[-0.01em] lg:text-[2.75rem]">
        ¿Olvidaste tu contraseña?
      </h1>

      <FormularioOlvideContrasena />
    </PantallaAcceso>
  );
}
