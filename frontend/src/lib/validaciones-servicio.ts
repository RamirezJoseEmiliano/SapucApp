// Validaciones del formulario "Publicar un servicio".
// Se usan en el navegador (para avisar al instante) y en la Server Action (porque el navegador se puede
// saltear). Las reglas son las de la API (CrearServicioDto y ServicioService.CrearAsync), más algunas
// pensadas para que sea fácil completarlo: el precio se puede escribir "15.000" y las coordenadas se pegan
// tal cual las copia Google Maps.

import { esCategoria } from "@/lib/categorias";
import { esFechaValida } from "@/lib/fechas";
import { LIMITES_CORRIENTES, buscarLocalidad } from "@/lib/localidades";
import { leerTexto } from "@/lib/validaciones";
import { NUMERO_DE_CATEGORIA, type CrearServicioDto } from "@/types/servicios";

export const LIMITES_SERVICIO = {
  titulo: 150,
  descripcion: 2000,
  zona: 100, // la zona es "Localidad - Lugar": las dos partes juntas
  precioMaximo: 99_999_999,
  cupoMaximo: 10_000,
  fotos: 10,
  largoFoto: 500,
  fechas: 60,
} as const;

const MENSAJES = {
  categoriaVacia: "Elegí qué tipo de servicio ofrecés.",
  tituloVacio: "Escribí el nombre del servicio.",
  tituloLargo: `El nombre es muy largo: usá hasta ${LIMITES_SERVICIO.titulo} letras.`,
  descripcionVacia: "Contá con tus palabras qué ofrecés.",
  descripcionLarga: "La descripción es muy larga: usá hasta 2.000 letras.",
  precioVacio: "Escribí cuánto paga cada persona.",
  precioInvalido: "Escribí el precio solo con números. Por ejemplo: 15000 o 15.000.",
  precioCero: "El precio tiene que ser mayor a 0.",
  precioAlto: "Revisá el precio: es demasiado alto.",
  localidadVacia: "Elegí la localidad donde está el servicio.",
  ubicacionInvalida:
    "No entendimos la ubicación. Pegá las coordenadas tal cual las copia Google Maps, por ejemplo: -27.4692, -58.8306.",
  ubicacionFuera:
    "Esa ubicación no queda en Corrientes. Revisá que los dos números empiecen con el signo menos (-), o dejá el campo vacío.",
  fechaNinguna: "Cargá al menos una fecha: elegí el día y cuántos lugares hay.",
} as const;

/** Los campos que siempre están, en el orden de la pantalla (así el foco va al primero con problemas). */
export const CAMPOS_FIJOS = [
  "categoria",
  "titulo",
  "descripcion",
  "precio",
  "localidad",
  "lugar",
  "ubicacion",
] as const;

// ---------- Filas de fechas y de fotos ----------
// Cada fila tiene un número (id) que pone el formulario y no cambia aunque se quiten otras filas.
// Cada cajita es un campo aparte ("fecha-3-dia", "fecha-3-cupo", "foto-1-url"): así el aviso aparece
// justo debajo de la cajita que hay que corregir.

export type TipoFila = "fecha" | "foto";
type Id = number | string;

export const nombreDia = (id: Id) => `fecha-${id}-dia`;
export const nombreCupo = (id: Id) => `fecha-${id}-cupo`;
export const nombreFoto = (id: Id) => `foto-${id}-url`;

const PATRON_FILA: Record<TipoFila, RegExp> = {
  fecha: /^fecha-(\d+)-dia$/,
  foto: /^foto-(\d+)-url$/,
};

/** Los ids de las filas que llegaron en el formulario, en el orden de la pantalla. */
export function idsDeFilas(datos: FormData, tipo: TipoFila): string[] {
  const ids: string[] = [];
  for (const nombre of datos.keys()) {
    const id = PATRON_FILA[tipo].exec(nombre)?.[1];
    if (id !== undefined && !ids.includes(id)) ids.push(id);
  }
  return ids;
}

/** Todos los campos del formulario, en el orden de la pantalla: los fijos y después las filas. */
export function listaDeCampos(idsFechas: Id[], idsFotos: Id[]): string[] {
  return [
    ...CAMPOS_FIJOS,
    ...idsFechas.flatMap((id) => [nombreDia(id), nombreCupo(id)]),
    ...idsFotos.map((id) => nombreFoto(id)),
  ];
}

/** Los campos de un formulario ya enviado (en el servidor no sabemos de antemano cuántas filas hay). */
export function camposDelFormulario(datos: FormData): string[] {
  return listaDeCampos(idsDeFilas(datos, "fecha"), idsDeFilas(datos, "foto"));
}

// ---------- Cómo leemos lo que escribe la persona ----------

/**
 * "15000", "15.000" o "$ 15.000,50" → 15000 / 15000 / 15000.5 (formato argentino:
 * punto para los miles y coma para los centavos). Si no se entiende, null.
 */
export function leerPrecio(texto: string): number | null {
  const limpio = texto.replace(/[$\s]/g, "");
  if (!/^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(limpio)) return null;
  return Number(limpio.replace(/\./g, "").replace(",", "."));
}

/**
 * La descripción sin espacios de más. Al enviar el formulario, el navegador manda cada "Enter" como dos
 * caracteres (\r\n): los dejamos en uno solo (\n), así el largo es el mismo que ve la persona en el contador.
 */
export function leerDescripcion(datos: FormData): string {
  return leerTexto(datos, "descripcion").replace(/\r\n?/g, "\n").trim();
}

/** "20" → 20. Solo números enteros; si no, null. */
export function leerCupo(texto: string): number | null {
  const limpio = texto.trim();
  return /^\d+$/.test(limpio) ? Number(limpio) : null;
}

/**
 * "-27.4692, -58.8306" (como lo copia Google Maps) → { latitud, longitud }.
 * También acepta coma decimal ("-27,4692 -58,8306"). Tienen que ser exactamente dos números.
 */
export function leerCoordenadas(texto: string): { latitud: number; longitud: number } | null {
  const numeros = texto.match(/-?\d+(?:[.,]\d+)?/g);
  if (!numeros || numeros.length !== 2) return null;
  const [latitud, longitud] = numeros.map((numero) => Number(numero.replace(",", ".")));
  return { latitud, longitud };
}

export function quedaEnCorrientes({ latitud, longitud }: { latitud: number; longitud: number }): boolean {
  const l = LIMITES_CORRIENTES;
  return (
    latitud >= l.latitudMinima &&
    latitud <= l.latitudMaxima &&
    longitud >= l.longitudMinima &&
    longitud <= l.longitudMaxima
  );
}

/** Como la API: una URL completa que empiece con http:// o https://. */
function esUrlDeFoto(texto: string): boolean {
  try {
    const url = new URL(texto);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

/** Arma la zona como "Localidad - Lugar" (o solo la localidad si no escribió un lugar). */
export function armarZona(localidad: string, lugar: string): string {
  const lugarLimpio = lugar.trim();
  return lugarLimpio ? `${localidad} - ${lugarLimpio}` : localidad;
}

const formatoNumero = new Intl.NumberFormat("es-AR");

// ---------- Validación de cada campo ----------

/**
 * Valida UN campo. `hoy` es la fecha de hoy en la Argentina ("AAAA-MM-DD"): la pasa quien llama,
 * porque en el navegador y en el servidor se calcula distinto.
 */
export function validarCampoServicio(campo: string, datos: FormData, hoy: string): string | undefined {
  switch (campo) {
    case "categoria":
      return esCategoria(leerTexto(datos, "categoria")) ? undefined : MENSAJES.categoriaVacia;

    case "titulo": {
      const titulo = leerTexto(datos, "titulo").trim();
      if (titulo === "") return MENSAJES.tituloVacio;
      if (titulo.length > LIMITES_SERVICIO.titulo) return MENSAJES.tituloLargo;
      return undefined;
    }

    case "descripcion": {
      const descripcion = leerDescripcion(datos);
      if (descripcion === "") return MENSAJES.descripcionVacia;
      if (descripcion.length > LIMITES_SERVICIO.descripcion) return MENSAJES.descripcionLarga;
      return undefined;
    }

    case "precio": {
      const texto = leerTexto(datos, "precio").trim();
      if (texto === "") return MENSAJES.precioVacio;
      const precio = leerPrecio(texto);
      if (precio === null) return MENSAJES.precioInvalido;
      if (precio <= 0) return MENSAJES.precioCero;
      if (precio > LIMITES_SERVICIO.precioMaximo) return MENSAJES.precioAlto;
      return undefined;
    }

    case "localidad":
      return buscarLocalidad(leerTexto(datos, "localidad")) ? undefined : MENSAJES.localidadVacia;

    case "lugar": {
      // La zona entera ("Localidad - Lugar") no puede pasar de 100 letras.
      const localidad = buscarLocalidad(leerTexto(datos, "localidad"));
      const zona = armarZona(localidad?.nombre ?? "", leerTexto(datos, "lugar"));
      if (zona.length <= LIMITES_SERVICIO.zona) return undefined;
      const disponibles = LIMITES_SERVICIO.zona - (localidad ? localidad.nombre.length + 3 : 0);
      return `El lugar es muy largo: usá hasta ${disponibles} letras.`;
    }

    case "ubicacion": {
      const texto = leerTexto(datos, "ubicacion").trim();
      if (texto === "") return undefined; // es opcional: usamos el centro de la localidad
      const coordenadas = leerCoordenadas(texto);
      if (!coordenadas) return MENSAJES.ubicacionInvalida;
      return quedaEnCorrientes(coordenadas) ? undefined : MENSAJES.ubicacionFuera;
    }

    default: {
      const fila = /^(fecha|foto)-(\d+)-(dia|cupo|url)$/.exec(campo);
      if (!fila) return undefined;
      const [, , id, parte] = fila;
      if (parte === "dia") return validarDia(id, datos, hoy);
      if (parte === "cupo") return validarCupo(id, datos);
      return validarFoto(id, datos);
    }
  }
}

/** Lo que dice cada fila de fechas, y en qué lugar de la lista está ("Fecha 1", "Fecha 2"...). */
function leerFilaFecha(id: string, datos: FormData) {
  const ids = idsDeFilas(datos, "fecha");
  return {
    ids,
    posicion: ids.indexOf(id) + 1,
    dia: leerTexto(datos, nombreDia(id)).trim(),
    cupo: leerTexto(datos, nombreCupo(id)).trim(),
  };
}

function validarDia(id: string, datos: FormData, hoy: string): string | undefined {
  const { ids, posicion, dia, cupo } = leerFilaFecha(id, datos);

  if (dia === "") {
    if (cupo !== "") return `Fecha ${posicion}: elegí el día.`;
    // Una fila vacía no molesta, salvo que no haya ninguna fecha cargada: el aviso va en la primera.
    const hayAlgunaFecha = ids.some((otro) => leerTexto(datos, nombreDia(otro)).trim() !== "");
    return posicion === 1 && !hayAlgunaFecha ? MENSAJES.fechaNinguna : undefined;
  }
  if (!esFechaValida(dia)) return `Fecha ${posicion}: esa fecha no existe. Elegila con el calendario.`;
  if (dia < hoy) return `Fecha ${posicion}: ese día ya pasó. Elegí uno de hoy en adelante.`;

  const anteriores = ids.slice(0, posicion - 1).map((otro) => leerTexto(datos, nombreDia(otro)).trim());
  const repetida = anteriores.indexOf(dia);
  if (repetida !== -1) return `Fecha ${posicion}: ese día ya está cargado en la fecha ${repetida + 1}.`;
  return undefined;
}

function validarCupo(id: string, datos: FormData): string | undefined {
  const { posicion, dia, cupo: texto } = leerFilaFecha(id, datos);

  if (texto === "") return dia === "" ? undefined : `Fecha ${posicion}: escribí cuántos lugares hay ese día.`;
  const cupo = leerCupo(texto);
  if (cupo === null) return `Fecha ${posicion}: escribí los lugares solo con números, por ejemplo 20.`;
  if (cupo < 1) return `Fecha ${posicion}: tiene que haber al menos 1 lugar.`;
  if (cupo > LIMITES_SERVICIO.cupoMaximo) {
    const maximo = formatoNumero.format(LIMITES_SERVICIO.cupoMaximo);
    return `Fecha ${posicion}: son demasiados lugares (hasta ${maximo}).`;
  }
  return undefined;
}

function validarFoto(id: string, datos: FormData): string | undefined {
  const url = leerTexto(datos, nombreFoto(id)).trim();
  if (url === "") return undefined; // las fotos son opcionales

  const posicion = idsDeFilas(datos, "foto").indexOf(id) + 1;
  if (url.length > LIMITES_SERVICIO.largoFoto) {
    return `Foto ${posicion}: el enlace es muy largo (hasta ${LIMITES_SERVICIO.largoFoto} letras).`;
  }
  if (!esUrlDeFoto(url)) return `Foto ${posicion}: el enlace tiene que empezar con https:// (o http://).`;
  return undefined;
}

// ---------- Del formulario a lo que espera la API ----------

/**
 * Arma el cuerpo de POST /api/servicios con lo que escribió la persona.
 * Se llama solo después de validar: si algo no tiene sentido, devuelve null.
 */
export function armarServicio(datos: FormData): CrearServicioDto | null {
  const categoria = leerTexto(datos, "categoria");
  const localidad = buscarLocalidad(leerTexto(datos, "localidad"));
  const precio = leerPrecio(leerTexto(datos, "precio"));
  if (!esCategoria(categoria) || !localidad || precio === null) return null;

  const textoUbicacion = leerTexto(datos, "ubicacion").trim();
  // Sin ubicación exacta, el servicio queda en el centro de su localidad.
  const ubicacion = textoUbicacion ? leerCoordenadas(textoUbicacion) : localidad;
  if (!ubicacion) return null;

  return {
    titulo: leerTexto(datos, "titulo").trim(),
    descripcion: leerDescripcion(datos),
    categoria: NUMERO_DE_CATEGORIA[categoria],
    precio,
    fotos: idsDeFilas(datos, "foto")
      .map((id) => leerTexto(datos, nombreFoto(id)).trim())
      .filter((url) => url !== ""),
    zona: armarZona(localidad.nombre, leerTexto(datos, "lugar")),
    latitud: ubicacion.latitud,
    longitud: ubicacion.longitud,
    disponibilidades: idsDeFilas(datos, "fecha").flatMap((id) => {
      const fecha = leerTexto(datos, nombreDia(id)).trim();
      const cupoTotal = leerCupo(leerTexto(datos, nombreCupo(id)));
      return fecha !== "" && cupoTotal !== null ? [{ fecha, cupoTotal }] : [];
    }),
  };
}
