import { ClipboardCheck, UserCog } from "lucide-react";
import type { ReactNode } from "react";

interface Item {
  icono: ReactNode;
  texto: string;
}

const ICONO = "size-6";

// Lo que va a poder hacer la cuenta de administrador cuando esté lista su parte.
// (Lo del turista y lo del prestador ya está: ahora son accesos en el inicio.)
const PROXIMAMENTE: Item[] = [
  { icono: <ClipboardCheck aria-hidden className={ICONO} />, texto: "Aprobar publicaciones" },
  { icono: <UserCog aria-hidden className={ICONO} />, texto: "Activar o suspender cuentas" },
];

/** Tarjeta «Lo que se viene» del inicio del administrador (la muestra Accesos). */
export function Proximamente() {
  return (
    <section aria-labelledby="proximamente" className="rounded-3xl border-2 border-border bg-card p-6 sm:p-8">
      <h2 id="proximamente" className="flex flex-wrap items-center gap-3 text-2xl font-bold">
        Lo que se viene en SapucApp
        <span className="rounded-full bg-durazno px-3 py-0.5 text-lg font-bold text-vino">Muy pronto</span>
      </h2>
      {/*
        Una lista de una columna, con el ícono a la izquierda y el nombre al lado. Cada fila mide al menos lo que
        el ícono (min-h-14 = 56px) y centra el texto: con nombres de una o dos líneas, todas quedan del mismo alto.
      */}
      <ul className="mt-6 flex flex-col gap-4">
        {PROXIMAMENTE.map((item) => (
          <li key={item.texto} className="flex min-h-14 items-center gap-4">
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
