using System.ComponentModel.DataAnnotations;
using SapucApp.Entities.Enums;
using System.Timers;

namespace SapucApp.Services.DTOs
{

    // crear usuario
    public class RegisterRequestDto
    {
        [Required(ErrorMessage = "El nombre es obligatorio.")]
        [MaxLength(120, ErrorMessage = "El nombre no puede superar los 120 caracteres.")]
        public string Nombre { get; set; } = string.Empty;

        [Required(ErrorMessage = "El email es obligatorio.")]
        [EmailAddress(ErrorMessage = "El formato del email no es válido.")]
        [MaxLength(200, ErrorMessage = "El email no puede superar los 200 caracteres.")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "La contraseña es obligatoria.")]
        [MinLength(6, ErrorMessage = "La contraseña debe tener al menos 6 caracteres.")]
        public string Password { get; set; } = string.Empty;

        [Required(ErrorMessage = "El rol es obligatorio.")]
        public RolUsuario Rol { get; set; }

        [MaxLength(30, ErrorMessage = "El teléfono no puede superar los 30 caracteres.")]
        public string? TelefonoWhatsapp { get; set; }
    }

    // iniciar sesion
    public class LoginRequestDto
    {
        [Required(ErrorMessage = "El email es obligatorio.")]
        [EmailAddress(ErrorMessage = "El formato del email no es válido.")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "La contraseña es obligatoria.")]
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

    // "¿Olvidaste tu contraseña?": pedir el link para crear una nueva
    public class OlvideContrasenaRequestDto
    {
        [Required(ErrorMessage = "El email es obligatorio.")]
        [EmailAddress(ErrorMessage = "El formato del email no es válido.")]
        [MaxLength(200, ErrorMessage = "El email no puede superar los 200 caracteres.")]
        public string Email { get; set; } = string.Empty;
    }

    // crear la contraseña nueva con el email y el token que vienen en el link del mail
    public class RestablecerContrasenaRequestDto
    {
        [Required(ErrorMessage = "El email es obligatorio.")]
        [EmailAddress(ErrorMessage = "El formato del email no es válido.")]
        [MaxLength(200, ErrorMessage = "El email no puede superar los 200 caracteres.")]
        public string Email { get; set; } = string.Empty;

        // El token tal como viene en el link (en Base64Url).
        [Required(ErrorMessage = "El token es obligatorio.")]
        [MaxLength(2000, ErrorMessage = "El token no es válido.")]
        public string Token { get; set; } = string.Empty;

        [Required(ErrorMessage = "La contraseña nueva es obligatoria.")]
        [MinLength(6, ErrorMessage = "La contraseña debe tener al menos 6 caracteres.")]
        public string NuevaPassword { get; set; } = string.Empty;
    }

    // respuesta con un mensaje para mostrar (por ejemplo, después de pedir el link)
    public class MensajeResponseDto
    {
        public string Mensaje { get; set; } = string.Empty;
    }
}
