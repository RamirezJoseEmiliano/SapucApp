using SapucApp.Api.Enums;

namespace SapucApp.Api.DTOs
{

    // crear usuario
    public class RegisterRequestDto
    {
        public string Nombre { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public RolUsuario Rol { get; set; }
        public string? TelefonoWhatsapp { get; set; }
    }

    // iniciar sesion
    public class LoginRequestDto
    {
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    // respuesta hacia el front en formato JSON los datos que necesita (surge de la creacion del user)
    public class AuthResponseDto
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Rol { get; set; } = string.Empty;
        public string EstadoCuenta { get; set; } = string.Empty;
        public string Token { get; set; } = string.Empty;
    }
}
