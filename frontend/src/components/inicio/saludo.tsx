import {
  CalendarCheck,
  ClipboardCheck,
  ClipboardList,
  CircleCheck,
  Inbox,
  Luggage,
  Plus,
  Search,
  ShieldCheck,
  Store,
  WifiOff,
} from "lucide-react";
import Link from "next/link";

import {
  TeselaAtardecer,
  TeselaBotonera,
  TeselaFuelle,
  TeselaGuitarra,
  TeselaSapucay,
  TeselaSol,
} from "@/components/marca/teselas";
import { buttonVariants } from "@/components/ui/button";
import {
  RUTA_INICIO,
  RUTA_MIS_RESERVAS,
  RUTA_MIS_SERVICIOS,
  RUTA_MODERACION,
  RUTA_PUBLICAR_SERVICIO,
  RUTA_SERVICIOS,
  RUTA_SOLICITUDES,
} from "@/lib/rutas";
import { obtenerUsuarioActual } from "@/lib/usuario-actual";
import { cn } from "@/lib/utils";
import { formatearWhatsapp } from "@/lib/validaciones";
import type { RolUsuario } from "@/types/auth";

/** En computadora la tesela deja de ser cuadrada y llena su celda (alto de la tarjeta / 2). */
const TESELA_ALTA = "lg:aspect-auto lg:h-full";

const CUENTA: Record<RolUsuario, { nombre: string; icono: React.ReactNode; texto: string }> = {
  Turista: {
    nombre: "Cuenta de turista",
    icono: <Luggage aria-hidden className="size-5" />,
    texto: "Buscá peñas de chamamé, alojamientos, traslados y guías de toda Corrientes, y pedí tu lugar.",
  },
  Prestador: {
    nombre: "Cuenta de prestador",
    icono: <Store aria-hidden className="size-5" />,
    texto:
      "Este es tu lugar en SapucApp: publicá lo que ofrecés y respondé los pedidos de reserva que te lleguen.",
  },
  Administrador: {
    nombre: "Cuenta de administrador",
    icono: <ShieldCheck aria-hidden className="size-5" />,
    texto: "Desde acá podés revisar las publicaciones para que todo esté en orden.",
  },
};

interface Acceso {
  href: string;
  texto: string;
  icono: React.ReactNode;
}

/** Los botones de la bienvenida: lo que más usa cada tipo de cuenta. El primero es el principal (sol). */
const ACCESOS: Record<RolUsuario, Acceso[]> = {
  Turista: [
    { href: RUTA_SERVICIOS, texto: "Buscar servicios", icono: <Search aria-hidden /> },
    { href: RUTA_MIS_RESERVAS, texto: "Mis reservas", icono: <CalendarCheck aria-hidden /> },
  ],
  Prestador: [
    { href: RUTA_PUBLICAR_SERVICIO, texto: "Publicar un servicio", icono: <Plus aria-hidden /> },
    { href: RUTA_SOLICITUDES, texto: "Solicitudes recibidas", icono: <Inbox aria-hidden /> },
    { href: RUTA_MIS_SERVICIOS, texto: "Mis servicios", icono: <ClipboardList aria-hidden /> },
  ],
  Administrador: [
    { href: RUTA_MODERACION, texto: "Revisar publicaciones", icono: <ClipboardCheck aria-hidden /> },
  ],
};

/**
 * Tarjeta grande de bienvenida con el nombre y el tipo de cuenta.
 * Lee la sesión y la URL (?bienvenida=1 después de registrarse): se usa dentro de <Suspense>.
 */
export async function Saludo({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [usuario, parametros] = await Promise.all([obtenerUsuarioActual(), searchParams]);

  if (!usuario) {
    return (
      <section
        aria-labelledby="sin-datos"
        className="flex flex-col items-start gap-4 rounded-3xl border-2 border-destructive bg-error-suave p-6 sm:p-10"
      >
        <WifiOff aria-hidden className="size-10 text-destructive" />
        <h2 id="sin-datos" className="font-display text-3xl font-semibold text-destructive">
          No pudimos cargar tus datos
        </h2>
        <p className="text-xl">Revisá tu conexión a internet y volvé a intentar en un ratito.</p>
        <Link href={RUTA_INICIO} className={cn(buttonVariants({ size: "lg" }), "mt-2")}>
          Volver a intentar
        </Link>
      </section>
    );
  }

  const cuenta = CUENTA[usuario.rol] ?? CUENTA.Turista;
  const accesos = ACCESOS[usuario.rol] ?? [];
  const primerNombre = usuario.nombre.trim().split(/\s+/)[0];

  return (
    <>
      {parametros.bienvenida === "1" && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border-2 border-exito/40 bg-exito-suave p-5 text-exito"
        >
          <CircleCheck aria-hidden className="mt-0.5 size-7 shrink-0" />
          <div>
            <p className="text-xl font-bold">¡Sapucay! Tu cuenta ya está lista.</p>
            <p className="text-lg">Ya ingresaste: no tenés que hacer nada más.</p>
          </div>
        </div>
      )}

      <section
        aria-labelledby="saludo"
        className="overflow-hidden rounded-3xl bg-noche text-nacar lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,33rem)]"
      >
        {/* Mosaico: una fila en celular, 3×2 en computadora (ahí ocupa todo el alto de la tarjeta). */}
        <div className="mosaico grid grid-cols-3 lg:order-2 lg:h-full lg:grid-rows-2">
          <TeselaAtardecer className={TESELA_ALTA} />
          <TeselaSapucay className={TESELA_ALTA} />
          <TeselaBotonera className={TESELA_ALTA} />
          <TeselaFuelle className={cn("hidden lg:block", TESELA_ALTA)} />
          <TeselaGuitarra className={cn("hidden lg:block", TESELA_ALTA)} />
          <TeselaSol className={cn("hidden lg:block", TESELA_ALTA)} />
        </div>

        <div className="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-14">
          <p className="inline-flex items-center gap-2 rounded-full bg-sol px-4 py-1.5 text-lg font-bold text-noche">
            {cuenta.icono}
            {cuenta.nombre}
          </p>
          {/* En celular, 36px: así un nombre largo (ej. "Maximiliano") no se sale de la tarjeta. */}
          <h2
            id="saludo"
            className="font-display mt-5 text-4xl leading-[1.05] font-semibold tracking-[-0.015em] text-balance break-words sm:text-5xl lg:text-6xl"
          >
            ¡Hola, <span className="text-sol">{primerNombre}</span>!
          </h2>
          <p className="mt-3 text-2xl">Qué alegría tenerte en SapucApp.</p>
          <p className="mt-4 max-w-[34rem] text-xl leading-normal text-pretty text-lavanda">{cuenta.texto}</p>

          <dl className="mt-6 grid gap-x-3 gap-y-1 text-lg text-lavanda sm:grid-cols-[auto_1fr]">
            <dt className="font-bold text-nacar">Tu email:</dt>
            <dd className="break-all">{usuario.email}</dd>
            {usuario.telefonoWhatsapp && (
              <>
                <dt className="font-bold text-nacar">Tu WhatsApp:</dt>
                <dd>{formatearWhatsapp(usuario.telefonoWhatsapp)}</dd>
              </>
            )}
          </dl>

          {accesos.length > 0 && (
            <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
              {accesos.map((acceso, posicion) => (
                <Link
                  key={acceso.href}
                  href={acceso.href}
                  className={
                    posicion === 0
                      ? cn(buttonVariants({ size: "xl" }), "bg-sol text-noche hover:bg-durazno")
                      : cn(
                          buttonVariants({ variant: "outline", size: "xl" }),
                          "border-nacar bg-transparent text-nacar hover:bg-ciruela",
                        )
                  }
                >
                  {acceso.icono}
                  {acceso.texto}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

/** Lo que se ve mientras llegan los datos: misma forma que la tarjeta, para que nada salte. */
export function SaludoCargando() {
  return (
    <section
      aria-busy="true"
      className="flex min-h-[22rem] items-center gap-3 rounded-3xl bg-noche p-6 text-xl text-lavanda sm:p-10 lg:p-14"
    >
      <span
        aria-hidden
        className="size-6 animate-spin rounded-full border-3 border-lavanda/40 border-t-sol motion-reduce:animate-none"
      />
      <span role="status">Cargando tus datos…</span>
    </section>
  );
}
