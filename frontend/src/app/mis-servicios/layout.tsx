import { EncabezadoCuenta } from "@/components/cuenta/encabezado-cuenta";

// Lo común a "Mis servicios" y "Publicar un servicio": el encabezado con el logo y el menú de la cuenta.
// El proxy ya manda al login a quien entra sin sesión (ver RUTAS_PROTEGIDAS en src/lib/rutas.ts).
export default function LayoutMisServicios({ children }: LayoutProps<"/mis-servicios">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <EncabezadoCuenta />
      {children}
    </div>
  );
}
