namespace SapucApp.Services.DTOs
{
    // Lo que devuelve GET /api/users/me: los datos del usuario logueado (nunca el hash de la contraseña).
    public class UsuarioPerfilDto
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Rol { get; set; } = string.Empty;
        public string EstadoCuenta { get; set; } = string.Empty;
        public string? TelefonoWhatsapp { get; set; }
        public DateTime FechaCreacion { get; set; }
    }
}