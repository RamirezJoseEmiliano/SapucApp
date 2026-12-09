import type { ReactNode } from "react";

interface PasoProps {
  numero: number;
  titulo: string;
  /** Texto suave al lado del título, por ejemplo "(opcional)". */
  nota?: string;
  /** Si el paso es un grupo de opciones, va como <fieldset> con <legend> (así lo anuncia el lector). */
  comoGrupo?: boolean;
  describedBy?: string;
  children: ReactNode;
}

/** Un paso numerado del registro: "1 ¿Cómo vas a usar SapucApp?", "2 Tus datos"... */
export function Paso({ numero, titulo, nota, comoGrupo, describedBy, children }: PasoProps) {
  const encabezado = (
    <span className="flex items-center gap-3">
      <span
        aria-hidden
        className="numero-paso grid size-10 shrink-0 place-items-center rounded-full text-lg font-bold"
      >
        {numero}
      </span>
      <span className="text-xl font-bold leading-snug text-foreground sm:text-2xl">
        <span className="sr-only">Paso {numero}: </span>
        {titulo}
        {nota && <span className="font-normal text-muted-foreground"> {nota}</span>}
      </span>
    </span>
  );

  if (comoGrupo) {
    return (
      <fieldset aria-describedby={describedBy} className="paso flex min-w-0 flex-col gap-5">
        <legend className="mb-5">
          <h2>{encabezado}</h2>
        </legend>
        {children}
      </fieldset>
    );
  }

  const idTitulo = `paso-${numero}`;
  return (
    <section aria-labelledby={idTitulo} className="paso flex flex-col gap-6">
      <h2 id={idTitulo}>{encabezado}</h2>
      {children}
    </section>
  );
}
