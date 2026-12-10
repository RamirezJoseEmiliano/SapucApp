import "server-only";

import { llamarApi } from "@/services/api";
import type {
  AuthResponseDto,
  LoginRequestDto,
  MensajeResponseDto,
  OlvideContrasenaRequestDto,
  RegisterRequestDto,
  RestablecerContrasenaRequestDto,
  RolRegistro,
  UsuarioPerfilDto,
} from "@/types/auth";

// Llamadas a la API de autenticación (AuthController y UsersController).

/** La API espera el rol como número (enum RolUsuario de C#). */
const NUMERO_DE_ROL: Record<RolRegistro, RegisterRequestDto["rol"]> = {
  Turista: 1,
  Prestador: 2,
};

/** POST /api/auth/login → devuelve los datos del usuario y su token. */
export function iniciarSesion(datos: LoginRequestDto) {
  return llamarApi<AuthResponseDto>("/api/auth/login", { metodo: "POST", cuerpo: datos });
}

interface DatosRegistro {
  nombre: string;
  email: string;
  password: string;
  rol: RolRegistro;
  telefonoWhatsapp: string | null;
}

/** POST /api/auth/register → crea la cuenta y ya devuelve el token (queda logueado). */
export function registrarUsuario({ rol, ...resto }: DatosRegistro) {
  const cuerpo: RegisterRequestDto = { ...resto, rol: NUMERO_DE_ROL[rol] };
  return llamarApi<AuthResponseDto>("/api/auth/register", { metodo: "POST", cuerpo });
}

/** GET /api/users/me → datos del dueño del token. */
export function obtenerMiPerfil(token: string) {
  return llamarApi<UsuarioPerfilDto>("/api/users/me", { token });
}

/**
 * POST /api/auth/olvide-contrasena → la API manda por mail el link para crear una contraseña nueva.
 * Responde 200 exista o no la cuenta (así no revela qué emails están registrados).
 */
export function pedirLinkContrasena(datos: OlvideContrasenaRequestDto) {
  return llamarApi<MensajeResponseDto>("/api/auth/olvide-contrasena", { metodo: "POST", cuerpo: datos });
}

/** POST /api/auth/restablecer-contrasena → guarda la contraseña nueva. 410 si el link ya no sirve. */
export function restablecerContrasena(datos: RestablecerContrasenaRequestDto) {
  return llamarApi<MensajeResponseDto>("/api/auth/restablecer-contrasena", {
    metodo: "POST",
    cuerpo: datos,
  });
}
