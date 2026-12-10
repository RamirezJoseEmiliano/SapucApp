// Tipos que copian los DTOs de la API (SapucApp.Services/DTOs).
// ASP.NET Core manda y recibe el JSON en camelCase: "Nombre" en C# es "nombre" acá.

/** Roles tal como los devuelve la API (son roles de Identity). */
export type RolUsuario = "Turista" | "Prestador" | "Administrador";

/** Los únicos roles que se pueden elegir al crear una cuenta desde la web. */
export type RolRegistro = Exclude<RolUsuario, "Administrador">;

export type EstadoCuenta = "Activa" | "Pausada" | "Suspendida";

/** POST /api/auth/login */
export interface LoginRequestDto {
  email: string;
  password: string;
}

/** POST /api/auth/register */
export interface RegisterRequestDto {
  nombre: string;
  email: string;
  password: string;
  /**
   * El enum RolUsuario de C# viaja como número porque la API no usa JsonStringEnumConverter:
   * 1 = Turista, 2 = Prestador.
   */
  rol: 1 | 2;
  /** Solo dígitos, en formato internacional (ej. 5493794112233). Es opcional. */
  telefonoWhatsapp: string | null;
}

/** Respuesta del login y del registro. El token es el JWT. */
export interface AuthResponseDto {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  estadoCuenta: EstadoCuenta;
  token: string;
}

/** GET /api/users/me */
export interface UsuarioPerfilDto {
  id: number;
  nombre: string;
  email: string;
  rol: RolUsuario;
  estadoCuenta: EstadoCuenta;
  telefonoWhatsapp: string | null;
  /** Fecha en formato ISO, por ejemplo "2026-12-09T03:04:15". */
  fechaCreacion: string;
}

/** POST /api/auth/olvide-contrasena */
export interface OlvideContrasenaRequestDto {
  email: string;
}

/** POST /api/auth/restablecer-contrasena. El email y el token salen del link del mail. */
export interface RestablecerContrasenaRequestDto {
  email: string;
  token: string;
  nuevaPassword: string;
}

/** Respuesta con un mensaje (la usan olvide-contrasena y restablecer-contrasena). */
export interface MensajeResponseDto {
  mensaje: string;
}

/** Forma de todos los errores de la API. */
export interface ErrorResponseDto {
  statusCode: number;
  mensaje: string;
  errores?: string[] | null;
}
