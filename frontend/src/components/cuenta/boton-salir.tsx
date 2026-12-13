import { LogOut } from "lucide-react";

import { salir } from "@/actions/auth";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * «Cerrar sesión»: un <form> con la Server Action, así funciona aunque el JavaScript no haya cargado.
 * Lo usan el encabezado (desde 768px) y el panel del menú en el celular (ahí, con className="w-full").
 */
export function BotonSalir({ className }: { className?: string }) {
  return (
    <form action={salir}>
      <button type="submit" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "max-sm:px-3", className)}>
        <LogOut aria-hidden className="max-sm:hidden" />
        Cerrar sesión
      </button>
    </form>
  );
}
