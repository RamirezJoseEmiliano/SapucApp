import {
  BedDouble,
  Bus,
  CalendarCheck,
  ClipboardCheck,
  Map,
  MessageCircle,
  Music,
  Store,
  UserCog,
} from "lucide-react";
import type { ReactNode } from "react";

import { obtenerUsuarioActual } from "@/lib/usuario-actual";
import type { RolUsuario } from "@/types/auth";

interface Item {
  icono: ReactNode;
  texto: string;
}

const ICONO = "size-6";

// Lo que cada tipo de cuenta va a poder hacer cuando estén listos el catálogo y las reservas.
const PROXIMAMENTE: Record<RolUsuario, Item[]> = {
  Turista: [
    { icono: <Music aria-hidden className={ICONO} />, texto: "Peñas de chamamé" },
    { icono: <BedDouble aria-hidden className={ICONO} />, texto: "Alojamientos" },
    { icono: <Bus aria-hidden className={ICONO} />, texto: "Traslados" },
    { icono: <Map aria-hidden className={ICONO} />, texto: "Guías" },
  ],
  Prestador: [
    { icono: <Store aria-hidden className={ICONO} />, texto: "Publicar tu peña, alojamiento, traslado o recorrido." },
    { icono: <CalendarCheck aria-hidden className={ICONO} />, texto: "Recibir pedidos de reserva y confirmarlos." },
    { icono: <MessageCircle aria-hidden className={ICONO} />, texto: "Hablar por WhatsApp con quien reservó." },
  ],
  Administrador: [
    { icono: <ClipboardCheck aria-hidden className={ICONO} />, texto: "Aprobar o rechazar publicaciones." },
    { icono: <UserCog aria-hidden className={ICONO} />, texto: "Activar o suspender cuentas y servicios." },
  ],
};

/** Tarjeta "Lo que se viene": depende del tipo de cuenta, así que lee la sesión (va dentro de <Suspense>). */
export async function Proximamente() {
  const usuario = await obtenerUsuarioActual();
  if (!usuario) return null; // el aviso de error ya lo muestra el saludo

  const items = PROXIMAMENTE[usuario.rol] ?? PROXIMAMENTE.Turista;
  const esTurista = usuario.rol === "Turista";

  return (
    <section aria-labelledby="proximamente" className="rounded-3xl border-2 border-border bg-card p-6 sm:p-8">
      <h2 id="proximamente" className="flex flex-wrap items-center gap-3 text-2xl font-bold">
        Lo que se viene en SapucApp
        <span className="rounded-full bg-durazno px-3 py-0.5 text-lg font-bold text-vino">Muy pronto</span>
      </h2>
      <ul
        className={
          esTurista
            ? "mt-6 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4"
            : "mt-6 flex flex-col gap-4"
        }
      >
        {items.map((item) => (
          <li
            key={item.texto}
            className={esTurista ? "flex flex-col items-start gap-3" : "flex items-center gap-4"}
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-durazno text-noche">
              {item.icono}
            </span>
            <span className="text-xl leading-snug font-bold">{item.texto}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Mientras carga: misma tarjeta vacía, para que nada salte. */
export function ProximamenteCargando() {
  return <div aria-hidden className="min-h-56 rounded-3xl border-2 border-border bg-card" />;
}
