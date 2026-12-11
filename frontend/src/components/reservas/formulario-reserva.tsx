"use client";

import { Check, CircleSlash, Info, Minus, Plus, Users } from "lucide-react";
import { useActionState, useId, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { reservar } from "@/actions/reservas";
import { BotonEnviar } from "@/components/acceso/boton-enviar";
import { MensajeError } from "@/components/acceso/mensaje-error";
import { ResumenErrores, type EnlaceError } from "@/components/acceso/resumen-errores";
import { buttonVariants } from "@/components/ui/button";
import { useErroresFormulario } from "@/hooks/use-errores-formulario";
import { textoLugares } from "@/lib/catalogo";
import { conMayuscula, formatearDia } from "@/lib/fechas";
import { formatearPrecio } from "@/lib/precios";
import { cantidadDeLugares, primerNombre } from "@/lib/reservas";
import { cn } from "@/lib/utils";
import {
  CAMPOS_RESERVA,
  MAXIMO_LUGARES,
  leerLugares,
  validarCampoReserva,
  type CampoReserva,
} from "@/lib/validaciones-reserva";
import type { EstadoFormulario } from "@/types/formularios";
import type { DisponibilidadDto } from "@/types/servicios";

const ESTADO_INICIAL: EstadoFormulario<CampoReserva> = {};

/** Los botones − y +: cuadrados y del mismo alto que la cajita (60px), fáciles de tocar. */
const BOTON_CANTIDAD = cn(
  buttonVariants({ variant: "outline", size: "xl" }),
  "w-15 px-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
);

interface FormularioReservaProps {
  servicioId: number;
  /** Precio por persona, para la cuenta del total. */
  precio: number;
  /** Quién ofrece el servicio: a quién le llega el pedido. */
  nombrePrestador: string;
  /** Los días de hoy en adelante, en orden, con sus lugares libres. Los completos se ven pero no se pueden elegir. */
  fechas: DisponibilidadDto[];
  /** "AAAA-MM-DD" de hoy en la Argentina (lo calcula el servidor). */
  hoy: string;
  /** El día que buscó en el catálogo, para marcarlo con «La fecha que buscaste». */
  fechaBuscada?: string;
  /** El día que aparece elegido al abrir la página ("" = ninguno). */
  diaInicial: string;
  /** Los lugares que aparecen al abrir la página (por ejemplo, "1"). */
  lugaresInicial: string;
  /** false si no inició sesión: el botón lo lleva a ingresar y después lo trae de vuelta acá. */
  haySesion: boolean;
  /** Esta página (con los filtros del catálogo), para volver después de ingresar. */
  volver: string;
  /** id del título «Reservá tu lugar»: la tarjeta que lo contiene lo usa de nombre. */
  idTitulo: string;
  /** El aviso «No tiene fecha el …», si llegó buscando un día que este servicio no tiene. */
  avisoFecha?: ReactNode;
}

/**
 * «Reservá tu lugar», en el detalle de un servicio (POST /api/reservas).
 * Dos pasos: el día (tarjetas con los lugares libres) y cuántos lugares (con botones − y +). Abajo, la cuenta del
 * total. Funciona como los otros formularios: avisa los errores al salir de cada campo y al enviar, y si el servidor
 * responde con un problema no se borra nada de lo elegido.
 * Sin sesión, el botón dice «Ingresar para reservar»: la Server Action lo manda a ingresar y lo trae de vuelta acá,
 * con el día y los lugares ya elegidos.
 */
export function FormularioReserva({
  servicioId,
  precio,
  nombrePrestador,
  fechas,
  hoy,
  fechaBuscada,
  diaInicial,
  lugaresInicial,
  haySesion,
  volver,
  idTitulo,
  avisoFecha,
}: FormularioReservaProps) {
  const [estado, accion, enviando] = useActionState(reservar, ESTADO_INICIAL);
  const { formRef, avisoRef, errores, aviso, avisoDelServidor, alCambiar, alSalir, alEnviar, revisar } =
    useErroresFormulario(estado, (campo, datos) => validarCampoReserva(campo, datos, hoy, fechas), CAMPOS_RESERVA);

  // Lo que eligió, para la cuenta del total y el tope del botón +.
  // Los lugares son un campo "controlado" porque también los cambian los botones − y +. El día no: un radio
  // controlado volvería atrás cuando React limpia el formulario después de enviarlo. Por eso los radios usan
  // defaultChecked y acá guardamos una copia de lo que eligió.
  const [dia, setDia] = useState(estado.valores?.dia ?? diaInicial);
  const [lugares, setLugares] = useState(estado.valores?.lugares ?? lugaresInicial);

  // Si el día elegido se llenó mientras completaba el formulario, es como si no hubiera elegido ninguno.
  const elegido = fechas.find(
    (disponibilidad) => disponibilidad.fecha === dia && disponibilidad.cuposDisponibles > 0,
  );
  const maximo = Math.min(elegido?.cuposDisponibles ?? MAXIMO_LUGARES, MAXIMO_LUGARES);
  const cantidad = leerLugares(lugares);
  const puedeRestar = cantidad !== null && cantidad > 1;
  const puedeSumar = cantidad === null || cantidad < maximo;

  // Next deja escondidas en la página las últimas que visitaste: useId evita que los id se repitan entre ellas
  // (si no, un enlace del resumen podría llevar a la cajita de la página escondida).
  const base = useId();
  const ids = {
    errorDia: `${base}-dia-error`,
    lugares: `${base}-lugares`,
    ayudaLugares: `${base}-lugares-ayuda`,
    errorLugares: `${base}-lugares-error`,
  };
  const idDia = (fecha: string) => `${base}-dia-${fecha}`;

  // Cada enlace del resumen lleva a lo que hay que corregir: el día (el elegido o el primero con lugar) y los lugares.
  const destinoDia = elegido ?? fechas.find((disponibilidad) => disponibilidad.cuposDisponibles > 0);
  const enlaces: EnlaceError[] = [];
  if (errores.dia && destinoDia) enlaces.push({ campo: idDia(destinoDia.fecha), texto: errores.dia });
  if (errores.lugares) enlaces.push({ campo: ids.lugares, texto: errores.lugares });

  // El recuadro de arriba se va cuando ya no queda nada para corregir. Un aviso del servidor sin campos marcados
  // (por ejemplo, «Ya pediste lugar en este servicio para ese día») queda a la vista hasta el próximo envío.
  const erroresDelServidor = Object.values(estado.errores ?? {}).some(Boolean);
  const mostrarResumen = Boolean(aviso) && (enlaces.length > 0 || (avisoDelServidor && !erroresDelServidor));

  // Si cambian los lugares libres (después de un aviso del servidor, la página se actualiza), los radios se vuelven
  // a armar: así un día que se llenó no queda marcado.
  const claveFechas = fechas
    .map((disponibilidad) => `${disponibilidad.fecha}:${disponibilidad.cuposDisponibles}`)
    .join("|");

  function elegirDia(fecha: string) {
    setDia(fecha);
    const nuevo = fechas.find((disponibilidad) => disponibilidad.fecha === fecha);
    const noAlcanzan = cantidad !== null && nuevo !== undefined && cantidad > nuevo.cuposDisponibles;
    // Si los lugares estaban marcados, o ese día no alcanzan, lo avisamos ya (el radio ya está marcado en pantalla).
    if (errores.lugares || noAlcanzan) revisar("lugares");
  }

  function cambiarLugares(nueva: number) {
    // flushSync dibuja el número nuevo en el momento, porque revisar() lo lee de la pantalla.
    flushSync(() => setLugares(String(nueva)));
    if (errores.lugares) revisar("lugares");
  }

  function restar() {
    if (cantidad === null || cantidad <= 1) return;
    // Si se había pasado de los lugares libres, baja directo al máximo de ese día.
    cambiarLugares(Math.min(maximo, cantidad - 1));
  }

  function sumar() {
    if (cantidad !== null && cantidad >= maximo) return;
    cambiarLugares(cantidad === null ? 1 : cantidad + 1);
  }

  return (
    <form
      ref={formRef}
      action={accion}
      noValidate // los avisos los mostramos nosotros, más claros que los del navegador
      onChange={alCambiar}
      onBlur={alSalir}
      onSubmit={(evento) => {
        if (enviando) return evento.preventDefault(); // evita pedir dos veces
        alEnviar(evento, "Falta elegir algo o hay que corregirlo. Te lo marcamos abajo.");
      }}
      className="flex flex-col gap-7"
    >
      <h2 id={idTitulo} className="text-2xl font-bold">
        Reservá tu lugar
      </h2>

      <input type="hidden" name="servicio" value={servicioId} />
      <input type="hidden" name="volver" value={volver} />

      {mostrarResumen && (
        <ResumenErrores
          ref={avisoRef}
          titulo="No pudimos pedir la reserva"
          enlaces={enlaces}
          sugerencia={avisoDelServidor ? estado.sugerencia : undefined}
        >
          {aviso}
        </ResumenErrores>
      )}

      {avisoFecha}

      {/* Paso 1: el día. Radios nativos con forma de tarjeta (se eligen tocando, con el mouse o con las flechas). */}
      <fieldset
        data-campo="dia"
        aria-describedby={errores.dia ? ids.errorDia : undefined}
        className={cn("flex min-w-0 flex-col gap-4", errores.dia && "border-l-4 border-destructive pl-4")}
      >
        <legend className="mb-4">
          <h3>
            <EncabezadoPaso numero={1}>¿Qué día querés ir?</EncabezadoPaso>
          </h3>
        </legend>
        {errores.dia && <MensajeError id={ids.errorDia}>{errores.dia}</MensajeError>}
        <div key={claveFechas} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {fechas.map((disponibilidad) => (
            <OpcionDia
              key={disponibilidad.fecha}
              id={idDia(disponibilidad.fecha)}
              disponibilidad={disponibilidad}
              hoy={hoy}
              buscada={disponibilidad.fecha === fechaBuscada}
              marcada={disponibilidad.fecha === elegido?.fecha}
              idError={errores.dia ? ids.errorDia : undefined}
              alElegir={() => elegirDia(disponibilidad.fecha)}
            />
          ))}
        </div>
      </fieldset>

      {/* Paso 2: cuántos lugares. El título es la etiqueta de la cajita: tocarlo pone el cursor ahí. */}
      <div
        data-campo="lugares"
        className={cn("flex flex-col gap-3", errores.lugares && "border-l-4 border-destructive pl-4")}
      >
        <h3>
          <EncabezadoPaso numero={2}>
            <label htmlFor={ids.lugares}>¿Cuántos lugares?</label>
          </EncabezadoPaso>
        </h3>
        <div id={ids.ayudaLugares} className="text-lg leading-normal text-muted-foreground">
          <p>Uno por cada persona que va, contándote a vos.</p>
          {elegido && <p>Ese día podés pedir hasta {cantidadDeLugares(maximo)}.</p>}
        </div>
        {errores.lugares && <MensajeError id={ids.errorLugares}>{errores.lugares}</MensajeError>}
        <div className="flex items-center gap-3">
          {/* aria-disabled en vez de disabled: si el botón llega al tope, el cursor del teclado no se pierde. */}
          <button
            type="button"
            onClick={restar}
            aria-label="Un lugar menos"
            aria-controls={ids.lugares}
            aria-disabled={!puedeRestar}
            className={BOTON_CANTIDAD}
          >
            <Minus aria-hidden className="size-7" />
          </button>
          <input
            id={ids.lugares}
            name="lugares"
            inputMode="numeric"
            autoComplete="off"
            maxLength={5}
            value={lugares}
            onChange={(evento) => setLugares(evento.target.value)}
            aria-invalid={errores.lugares ? true : undefined}
            aria-describedby={errores.lugares ? `${ids.errorLugares} ${ids.ayudaLugares}` : ids.ayudaLugares}
            className="h-15 w-28 min-w-0 rounded-xl border-2 border-input bg-card px-2 text-center text-2xl font-bold text-foreground transition-[border-color] duration-150 outline-none focus-visible:border-noche focus-visible:foco aria-invalid:border-destructive"
          />
          <button
            type="button"
            onClick={sumar}
            aria-label="Un lugar más"
            aria-controls={ids.lugares}
            aria-disabled={!puedeSumar}
            className={BOTON_CANTIDAD}
          >
            <Plus aria-hidden className="size-7" />
          </button>
        </div>
      </div>

      {/* role="status": el lector de pantalla lee la cuenta cada vez que cambia. */}
      <div role="status">
        {elegido && cantidad !== null && cantidad >= 1 && cantidad <= maximo && (
          <p className="aparece-suave rounded-2xl border-2 border-sol bg-nacar p-4 text-lg leading-normal text-foreground">
            Vas a pedir <strong>{cantidadDeLugares(cantidad)}</strong> para el{" "}
            <strong>{formatearDia(elegido.fecha, hoy)}</strong>. En total serían{" "}
            <strong className="whitespace-nowrap">{formatearPrecio(precio * cantidad)}</strong>
            {cantidad > 1 && ` (${formatearPrecio(precio)} por persona)`}.
          </p>
        )}
      </div>

      <p className="flex items-start gap-3 rounded-xl bg-muted p-4 text-lg leading-normal text-foreground">
        <Info aria-hidden className="mt-0.5 size-6 shrink-0" />
        {haySesion ? (
          <span>
            <strong>Todavía no pagás nada.</strong> Le mandamos tu pedido a {primerNombre(nombrePrestador)} y, cuando
            lo confirme, tu lugar queda guardado. Lo seguís en «Mis reservas».
          </span>
        ) : (
          <span>
            Para reservar, <strong>ingresá con tu cuenta de turista</strong>. Después volvés acá, con el día y los
            lugares que elegiste.
          </span>
        )}
      </p>

      <BotonEnviar enviando={enviando} textoEnviando={haySesion ? "Pidiendo tu lugar…" : "Un momento…"}>
        {haySesion ? "Pedir la reserva" : "Ingresar para reservar"}
      </BotonEnviar>
    </form>
  );
}

/** El número del paso en un círculo sol y el título («1 ¿Qué día querés ir?»), como en el registro. */
function EncabezadoPaso({ numero, children }: { numero: number; children: ReactNode }) {
  return (
    <span className="flex items-center gap-3">
      <span
        aria-hidden
        className="grid size-10 shrink-0 place-items-center rounded-full bg-sol text-xl font-bold text-noche"
      >
        {numero}
      </span>
      <span className="text-2xl leading-snug font-bold text-foreground">
        <span className="sr-only">Paso {numero}: </span>
        {children}
      </span>
    </span>
  );
}

interface OpcionDiaProps {
  id: string;
  disponibilidad: DisponibilidadDto;
  hoy: string;
  /** Si es el día que buscó en el catálogo. */
  buscada: boolean;
  /** Si aparece elegido al cargar. */
  marcada: boolean;
  /** id del mensaje de error del día, si hay uno. */
  idError?: string;
  alElegir: () => void;
}

/**
 * Un día para elegir: una tarjeta con la fecha en palabras y los lugares que quedan. Por dentro es un radio nativo;
 * la tarjeta cambia de color con "has-[:checked]", sin JavaScript. Los días completos no se pueden elegir.
 */
function OpcionDia({ id, disponibilidad, hoy, buscada, marcada, idError, alElegir }: OpcionDiaProps) {
  const completo = disponibilidad.cuposDisponibles <= 0;

  return (
    <label
      className={cn(
        "group/opcion flex items-center gap-4 rounded-2xl border-2 p-4 transition-[border-color,background-color] duration-150",
        completo
          ? "cursor-not-allowed border-dashed border-input bg-muted"
          : "cursor-pointer bg-card hover:bg-nacar has-[:checked]:border-noche has-[:checked]:bg-durazno has-[:focus-visible]:foco",
        !completo && (idError ? "border-destructive" : "border-input"),
      )}
    >
      <input
        id={id}
        type="radio"
        name="dia"
        value={disponibilidad.fecha}
        defaultChecked={marcada}
        disabled={completo}
        onChange={alElegir}
        // Como en el registro: data-invalido le dice al formulario a dónde llevar el cursor si falta elegir.
        data-invalido={idError && !completo ? true : undefined}
        aria-describedby={idError}
        className="sr-only"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        {buscada && <span className="text-lg font-bold text-vino">La fecha que buscaste</span>}
        {disponibilidad.fecha === hoy && <span className="text-lg font-bold text-vino">Es hoy</span>}
        <span className="text-xl leading-snug font-bold text-foreground">
          {conMayuscula(formatearDia(disponibilidad.fecha, hoy))}
        </span>
        <span
          className={cn(
            "flex items-center gap-2 text-lg",
            completo ? "font-bold text-destructive" : "text-muted-foreground",
          )}
        >
          {completo ? (
            <CircleSlash aria-hidden className="size-5 shrink-0" />
          ) : (
            <Users aria-hidden className="size-5 shrink-0" />
          )}
          {textoLugares(disponibilidad.cuposDisponibles, disponibilidad.cupoTotal)}
        </span>
      </span>
      {!completo && (
        <span
          aria-hidden
          className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-input bg-card transition-[background-color,border-color] duration-150 group-has-[:checked]/opcion:border-noche group-has-[:checked]/opcion:bg-noche"
        >
          <Check
            className="size-5 text-crema opacity-0 transition-opacity duration-150 group-has-[:checked]/opcion:opacity-100"
            strokeWidth={3}
          />
        </span>
      )}
    </label>
  );
}
