import { Info } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { AvisoFechaBuscada, FechasServicio } from "@/components/servicios/fechas-servicio";
import { fechasDesde, urlServicio, type ParametrosUrl } from "@/lib/catalogo";
import { RUTA_SOLICITUDES } from "@/lib/rutas";
import { MAXIMO_LUGARES, leerLugares } from "@/lib/validaciones-reserva";
import type { UsuarioPerfilDto } from "@/types/auth";
import type { DisponibilidadDto, FiltrosCatalogo, ServicioDto } from "@/types/servicios";

import { FormularioReserva } from "./formulario-reserva";

interface SeccionReservaProps {
  servicio: ServicioDto;
  /** La persona que inició sesión, o null si es un visitante. */
  usuario: UsuarioPerfilDto | null;
  /** id del título: la tarjeta de la derecha del detalle lo usa de nombre. */
  idTitulo: string;
  /** Los filtros con los que llegó desde el catálogo. */
  filtros: FiltrosCatalogo;
  /** La dirección de la página. Al volver de ingresar trae ?dia=...&lugares=... con lo que había elegido. */
  parametros: ParametrosUrl;
  /** "AAAA-MM-DD" de hoy en la Argentina. */
  hoy: string;
}

/**
 * La parte de reservar en el detalle de un servicio:
 * - turistas y visitantes: el formulario «Reservá tu lugar» (a los visitantes los manda a ingresar y los trae de vuelta);
 * - prestadores y administradores: solo las fechas, porque las reservas se hacen con una cuenta de turista;
 * - si no queda ningún día con lugar: las fechas, con un aviso.
 */
export function SeccionReserva({ servicio, usuario, idTitulo, filtros, parametros, hoy }: SeccionReservaProps) {
  const proximas = fechasDesde(servicio.disponibilidades, hoy);
  const conLugar = proximas.filter((disponibilidad) => disponibilidad.cuposDisponibles > 0);
  const fechas = (
    <FechasServicio
      idTitulo={idTitulo}
      disponibilidades={servicio.disponibilidades}
      fechaBuscada={filtros.fecha}
      hoy={hoy}
    />
  );

  if (usuario && usuario.rol !== "Turista") {
    return (
      <>
        {fechas}
        <Nota>
          Las reservas se hacen con una cuenta de turista.
          {usuario.rol === "Prestador" && (
            <>
              {" "}
              Los pedidos para tus servicios los ves en{" "}
              <Link
                href={RUTA_SOLICITUDES}
                className="font-bold underline decoration-fucsia decoration-2 underline-offset-4"
              >
                Solicitudes recibidas
              </Link>
              .
            </>
          )}
        </Nota>
      </>
    );
  }

  if (conLugar.length === 0) {
    return (
      <>
        {fechas}
        {/* Sin fechas, la lista ya lo dice («Por ahora no tiene fechas»). Con fechas, todas están completas. */}
        {proximas.length > 0 && <Nota>Por ahora no quedan lugares para reservar. Volvé a mirar en unos días.</Nota>}
      </>
    );
  }

  // Al volver de ingresar, los lugares que había elegido (?lugares=2). Si no sirven, 1.
  const lugaresPedidos = leerLugares(primerValor(parametros.lugares));
  const lugaresInicial =
    lugaresPedidos !== null && lugaresPedidos >= 1 && lugaresPedidos <= MAXIMO_LUGARES ? String(lugaresPedidos) : "1";

  return (
    <FormularioReserva
      servicioId={servicio.id}
      precio={servicio.precio}
      nombrePrestador={servicio.nombrePrestador}
      fechas={proximas}
      hoy={hoy}
      fechaBuscada={filtros.fecha}
      diaInicial={diaParaEmpezar(conLugar, primerValor(parametros.dia), filtros.fecha)}
      lugaresInicial={lugaresInicial}
      haySesion={usuario !== null}
      volver={urlServicio(servicio.id, filtros)}
      idTitulo={idTitulo}
      avisoFecha={<AvisoFechaBuscada proximas={proximas} fechaBuscada={filtros.fecha} hoy={hoy} />}
    />
  );
}

/** Si un parámetro viene repetido (?dia=a&dia=b), usamos el primero. */
function primerValor(valor: string | string[] | undefined): string {
  return (Array.isArray(valor) ? valor[0] : valor) ?? "";
}

/**
 * El día que aparece elegido al abrir la página: el que había elegido antes de ingresar (?dia=), si no el que buscó
 * en el catálogo, y si hay un solo día con lugar, ese. Siempre que todavía tenga lugar; si no, ninguno.
 */
function diaParaEmpezar(conLugar: DisponibilidadDto[], ...candidatos: (string | undefined)[]): string {
  const elegible = candidatos.find(
    (candidato) => candidato && conLugar.some((disponibilidad) => disponibilidad.fecha === candidato),
  );
  if (elegible) return elegible;
  return conLugar.length === 1 ? conLugar[0].fecha : "";
}

/** Una aclaración debajo de las fechas, con el ícono de información. */
function Nota({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-3 rounded-2xl bg-muted p-4 text-lg leading-normal">
      <Info aria-hidden className="mt-0.5 size-6 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
