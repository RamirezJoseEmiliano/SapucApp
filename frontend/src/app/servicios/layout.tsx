import { EncabezadoCatalogo } from "@/components/servicios/encabezado-catalogo";

// Lo común al catálogo (/servicios) y al detalle de cada servicio (/servicios/3): el encabezado.
// Son páginas públicas: el proxy no pide sesión para verlas (como GET /api/servicios).
export default function LayoutServicios({ children }: LayoutProps<"/servicios">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <EncabezadoCatalogo />
      {children}
    </div>
  );
}
