import { obtenerUsuarioActual } from "@/lib/usuario-actual";

/**
 * «¿Sabías que…?»: el dato sobre el chamamé que va a la derecha del inicio.
 * Solo lo ven los turistas: a prestadores y administradores no se les muestra.
 * Lee la sesión (para saber el tipo de cuenta), así que va dentro de <Suspense>.
 */
export async function DatoCultural() {
  const usuario = await obtenerUsuarioActual();
  // Si no pudimos cargar el usuario (null), tampoco: no sabemos si es turista.
  if (usuario?.rol !== "Turista") return null;

  return (
    <section aria-labelledby="sabias-que" className="rounded-3xl bg-sol p-6 text-noche sm:p-8">
      <h2 id="sabias-que" className="font-display text-3xl font-semibold">
        ¿Sabías que…?
      </h2>
      <p className="mt-3 text-lg leading-relaxed">
        Desde 2020, el chamamé es <strong>Patrimonio Cultural Inmaterial de la Humanidad</strong>{" "}
        (UNESCO). Y su grito, el sapucay, puede ser de alegría, de pena o de coraje.
      </p>
    </section>
  );
}
