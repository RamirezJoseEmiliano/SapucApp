import { redirect } from "next/navigation";

import { RUTA_INGRESAR } from "@/lib/rutas";

// La raíz todavía no tiene contenido propio. Normalmente el proxy ya redirige antes de llegar acá
// (al inicio si hay sesión, al login si no); esto queda como respaldo.
export default function PaginaRaiz() {
  redirect(RUTA_INGRESAR);
}
