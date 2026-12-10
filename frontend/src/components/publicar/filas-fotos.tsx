"use client";

import { MensajeError } from "@/components/acceso/mensaje-error";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { LIMITES_SERVICIO, nombreFoto } from "@/lib/validaciones-servicio";

import { BotonAgregar, TarjetaFila, type Fila } from "./filas";

interface FilasFotosProps {
  filas: Fila[];
  alAgregar: () => void;
  alQuitar: (id: number) => void;
  errores: Partial<Record<string, string>>;
  valores: Record<string, string>;
}

/**
 * Las fotos, como enlaces (la API todavía no permite subir archivos).
 * Todas son opcionales: una cajita vacía no se manda.
 */
export function FilasFotos({ filas, alAgregar, alQuitar, errores, valores }: FilasFotosProps) {
  return (
    <div className="flex flex-col gap-5">
      <ol className="flex flex-col gap-4">
        {filas.map((fila, indice) => {
          const nombre = nombreFoto(fila.id);
          const error = errores[nombre];
          return (
            <TarjetaFila
              key={fila.id}
              titulo={`Foto ${indice + 1}`}
              idTitulo={`foto-${fila.id}-titulo`}
              alQuitar={filas.length > 1 ? () => alQuitar(fila.id) : null}
            >
              <div data-campo={nombre} className={cn("flex flex-col gap-2", error && "border-l-4 border-destructive pl-4")}>
                <label htmlFor={nombre} className="text-xl leading-snug font-bold text-foreground">
                  Enlace de la foto
                </label>
                {error && <MensajeError id={`${nombre}-error`}>{error}</MensajeError>}
                <Input
                  id={nombre}
                  name={nombre}
                  type="url"
                  inputMode="url"
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={LIMITES_SERVICIO.largoFoto}
                  defaultValue={valores[nombre]}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? `${nombre}-error` : undefined}
                />
              </div>
            </TarjetaFila>
          );
        })}
      </ol>
      <BotonAgregar
        onClick={alAgregar}
        avisoMaximo={
          filas.length >= LIMITES_SERVICIO.fotos
            ? `Ya cargaste ${LIMITES_SERVICIO.fotos} fotos: es el máximo para una publicación.`
            : null
        }
      >
        Agregar otra foto
      </BotonAgregar>
    </div>
  );
}
