"use client";

import { Info } from "lucide-react";
import { useActionState } from "react";

import { publicarServicio } from "@/actions/servicios";
import { BotonEnviar } from "@/components/acceso/boton-enviar";
import { CampoTexto } from "@/components/acceso/campo-texto";
import { Paso } from "@/components/acceso/paso";
import { ResumenErrores, type EnlaceError } from "@/components/acceso/resumen-errores";
import { useErroresFormulario } from "@/hooks/use-errores-formulario";
import {
  LIMITES_SERVICIO,
  listaDeCampos,
  nombreDia,
  nombreFoto,
  validarCampoServicio,
} from "@/lib/validaciones-servicio";
import type { EstadoFormulario } from "@/types/formularios";

import { CampoDescripcion } from "./campo-descripcion";
import { CampoLocalidad } from "./campo-localidad";
import { CampoPrecio } from "./campo-precio";
import { CampoUbicacion } from "./campo-ubicacion";
import { useFilas } from "./filas";
import { FilasFechas } from "./filas-fechas";
import { FilasFotos } from "./filas-fotos";
import { ID_PRIMERA_CATEGORIA, SelectorCategoria } from "./selector-categoria";

const ESTADO_INICIAL: EstadoFormulario<string> = {};

interface FormularioPublicarProps {
  /** La fecha de hoy en la Argentina ("AAAA-MM-DD"). La calcula el servidor. */
  hoy: string;
}

/**
 * Formulario "Publicar un servicio" (solo para prestadores).
 * Mismo funcionamiento que el registro: avisa los errores al salir de cada cajita y al enviar,
 * lleva el cursor al primero, y si el servidor responde con un problema no se borra nada de lo escrito.
 * Las fechas y las fotos son filas que la persona agrega o quita.
 */
export function FormularioPublicar({ hoy }: FormularioPublicarProps) {
  const [estado, accion, enviando] = useActionState(publicarServicio, ESTADO_INICIAL);
  const fechas = useFilas(nombreDia);
  const fotos = useFilas(nombreFoto);

  // Los campos cambian con las filas: "fecha-1-dia", "fecha-1-cupo", "foto-1-url"...
  const campos = listaDeCampos(
    fechas.filas.map((fila) => fila.id),
    fotos.filas.map((fila) => fila.id),
  );
  const { formRef, avisoRef, errores, aviso, avisoDelServidor, alCambiar, alSalir, alEnviar } =
    useErroresFormulario(estado, (campo, datos) => validarCampoServicio(campo, datos, hoy), campos);
  const valores = estado.valores ?? {};

  // Cada enlace del resumen lleva a la cajita con el problema (en la categoría, a la primera tarjeta).
  const enlaces: EnlaceError[] = campos.flatMap((campo) => {
    const texto = errores[campo];
    if (!texto) return [];
    return [{ campo: campo === "categoria" ? ID_PRIMERA_CATEGORIA : campo, texto }];
  });

  // El recuadro de arriba se va cuando ya no queda nada para corregir (el formulario es largo y un
  // "faltan datos" viejo confunde). Un aviso del servidor sin cajitas marcadas, como "No pudimos
  // conectarnos", queda a la vista hasta el próximo envío.
  const erroresDelServidor = Object.values(estado.errores ?? {}).some(Boolean);
  const mostrarResumen = Boolean(aviso) && (enlaces.length > 0 || (avisoDelServidor && !erroresDelServidor));

  return (
    <form
      ref={formRef}
      action={accion}
      noValidate
      onChange={alCambiar}
      onBlur={alSalir}
      onSubmit={(evento) => {
        if (enviando) return evento.preventDefault();
        alEnviar(evento, "Faltan algunos datos o hay que corregirlos. Te los marcamos abajo.");
      }}
      className="flex flex-col gap-10"
    >
      {mostrarResumen && (
        <ResumenErrores ref={avisoRef} titulo="Todavía no publicamos tu servicio" enlaces={enlaces}>
          {aviso}
        </ResumenErrores>
      )}

      <Paso
        numero={1}
        titulo="¿Qué ofrecés?"
        comoGrupo
        describedBy={errores.categoria ? "categoria-error" : undefined}
      >
        <SelectorCategoria valorInicial={valores.categoria} error={errores.categoria} />
      </Paso>

      <div aria-hidden className="separador-fuelle" />

      <Paso numero={2} titulo="Contalo con tus palabras">
        <CampoTexto
          nombre="titulo"
          etiqueta="Nombre del servicio"
          ayuda="Así aparece en el catálogo. Por ejemplo: Peña «El Sapucay» en la Costanera."
          autoComplete="off"
          maxLength={LIMITES_SERVICIO.titulo}
          defaultValue={valores.titulo}
          error={errores.titulo}
        />
        <CampoDescripcion valorInicial={valores.descripcion} error={errores.descripcion} />
        <CampoPrecio valorInicial={valores.precio} error={errores.precio} />
      </Paso>

      <div aria-hidden className="separador-fuelle" />

      <Paso numero={3} titulo="¿Dónde es?">
        {/*
          key: si el servidor devuelve un error, React vuelve el formulario a lo que mandó la persona.
          Un <select> no se entera de ese cambio por sí solo: con la key se vuelve a armar con esa localidad.
        */}
        <CampoLocalidad
          key={valores.localidad ?? ""}
          valorInicial={valores.localidad}
          error={errores.localidad}
        />
        <CampoTexto
          nombre="lugar"
          etiqueta={
            <>
              Lugar o dirección <span className="font-normal text-muted-foreground">(opcional)</span>
            </>
          }
          ayuda="Barrio, calle o paraje. Por ejemplo: Costanera Sur, o Ruta 12 km 1030."
          autoComplete="off"
          maxLength={LIMITES_SERVICIO.zona}
          defaultValue={valores.lugar}
          error={errores.lugar}
        />
        <CampoUbicacion valorInicial={valores.ubicacion} error={errores.ubicacion} />
      </Paso>

      <div aria-hidden className="separador-fuelle" />

      <Paso numero={4} titulo="¿Qué días hay lugar?">
        <p className="-mt-2 text-lg leading-normal text-foreground">
          Para cada día, elegí la fecha en el calendario y escribí cuántos lugares hay: cuántas personas pueden
          reservar ese día.
        </p>
        <FilasFechas
          filas={fechas.filas}
          alAgregar={fechas.agregar}
          alQuitar={fechas.quitar}
          hoy={hoy}
          errores={errores}
          valores={valores}
        />
      </Paso>

      <div aria-hidden className="separador-fuelle" />

      <Paso numero={5} titulo="Fotos" nota="(opcional)">
        <p className="-mt-2 text-lg leading-normal text-foreground">
          Por ahora, las fotos se cargan con el enlace de una foto que ya esté en internet (empieza con
          https://). Si no tenés, dejalo vacío: podés publicar sin fotos.
        </p>
        <FilasFotos
          filas={fotos.filas}
          alAgregar={fotos.agregar}
          alQuitar={fotos.quitar}
          errores={errores}
          valores={valores}
        />
      </Paso>

      <p className="flex items-start gap-3 rounded-xl border-2 border-sol bg-nacar p-4 text-lg leading-normal text-foreground">
        <Info aria-hidden className="mt-0.5 size-6 shrink-0" />
        <span>
          <strong>Antes de aparecer en el catálogo</strong>, el equipo de SapucApp revisa tu publicación. Mientras
          tanto, la vas a ver en «Mis servicios» como «En revisión».
        </span>
      </p>

      <BotonEnviar enviando={enviando} textoEnviando="Publicando…">
        Publicar servicio
      </BotonEnviar>
    </form>
  );
}
